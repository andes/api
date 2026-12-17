# Administración de jobs programados (Agenda 6 + Agendash 8)

## Arquitectura: API y worker dedicado

ANDES separa la API HTTP del proceso que ejecuta jobs:

- **API HTTP (`node index.js`)**: expone la API de ANDES y la administración de jobs en `/agenda` (Agendash 8 con assets locales + login/permisos ANDES). Usa `AgendaAdminService`, que crea una conexión propia a MongoDB/Agenda 6 pero **nunca llama `agenda.start()` ni ejecuta handlers**. Puede desplegarse en varias réplicas.
- **Worker dedicado (`node jobs/agenda-worker.js`)**: única instancia que registra handlers, sincroniza las programaciones recurrentes de `agendaJobConfigs` en `agendaJobs`, llama `agenda.start()` y ejecuta cada job mediante el wrapper compatible con `jobs/manual.js`. En producción debe desplegarse en **una única instancia dedicada**, separada de las réplicas HTTP.
- El worker **también sirve la administración `/agenda`** en su propio puerto (`AGENDA_ADMIN_PORT`, default `3003`) con el mismo login/RBAC/sanitización/auditoría que la API, por lo que alcanza con levantar `npm run jobs` para ver la UI sin levantar la API completa. Se puede deshabilitar con `AGENDA_ADMIN_ENABLED=false` cuando la UI se exponga solo desde la API (puerto 3002). Ambas instancias comparten `MONGO_MAIN`/`MONGO_LOGS`; en producción elegir una URL pública (`AGENDA_ADMIN_URL`) o enrutar `/agenda` por proxy al proceso que corresponda.

Scripts de `package.json`:

| Script | Uso |
|---|---|
| `npm run tsc` | Compila TypeScript/CommonJS (incluye `jobs/agenda-worker.ts`, `jobs/agenda-migrate.ts` y el seed de módulo). |
| `npm run jobs` | Compila y ejecuta el worker dedicado (`node jobs/agenda-worker.js`). |
| `npm run jobs:migration` | Compila y genera el reporte JSON de jobs migrados/omitidos hacia `agendaJobConfigs`. |
| `npm run jobs:seed-module` | Compila y hace upsert idempotente del módulo/submódulo de administración de jobs en `modulos`. |
| `npm run lint` | ESLint del proyecto. |
| `npm test` | Tests Jest (incluye tests de catálogo/configuración, wrapper, worker/admin, permisos/módulo, sesión/RBAC/CSRF, sanitización y auditoría). |

En producción, después de compilar (`npm run tsc`), ejecutar:

- réplicas de API: `node index.js` (Dockerfile usa `CMD ["node", "index.js"]`);
- una instancia dedicada de worker: `node jobs/agenda-worker.js` (o `npm run jobs` si se quiere compilar en el despliegue).

No ejecutar el worker dentro de las réplicas de API ni en el arranque de `index.js`.

`npm run jobs` / `node jobs/agenda-worker.js` inicia el worker dedicado y, por defecto, también su servidor de administración en `http://localhost:3003/agenda/` (configurable con `AGENDA_ADMIN_PORT`/`AGENDA_ADMIN_HOST`; deshabilitable con `AGENDA_ADMIN_ENABLED=false`). Al arrancar muestra la URL activa y los jobs registrados. Para el login contra `authUsers` y la auditoría con `@andes/log`, el worker usa `MONGO_MAIN`/`MONGO_LOGS` (las mismas bases que la API); si dentro del worker aparecen warnings de conexión Mongo provenientes de procesos hijos (`jobs/manual.js`), revisar que las conexiones legacy de Mongoose usen `useUnifiedTopology: true` (ya configurado en `connections.ts`).

## Variables de entorno

Además de las variables existentes de ANDES (`MONGO_MAIN`, `MONGO_LOGS`, `APP_KEY`, `LDAP`, etc.):

| Variable | Descripción | Default |
|---|---|---|
| `MONGO_MAIN` / `AGENDA_MONGODB_URI` | MongoDB para configuración (`agendaJobConfigs`), Agenda (`agendaJobs`, `agenda_logs`) y el worker. `AGENDA_MONGODB_URI` tiene prioridad si se define. | `MONGO_MAIN` de `config.private.ts` |
| `MONGO_LOGS` | Base de logs de `@andes/log`; la auditoría de administración se escribe en la colección `jobs-admin`. | `mongodb://localhost:27017/andesLogs` |
| `AGENDA_TIMEZONE` | Zona horaria por defecto para jobs migrados. | `America/Argentina/Buenos_Aires` |
| `AGENDA_PROCESS_EVERY_MS` | Frecuencia de polling del worker Agenda en ms (soporta crons con segundos como `*/5 * * * * *`). | `1000` |
| `AGENDA_ADMIN_ENABLED` | Sirve la administración `/agenda` desde el proceso worker. `false` deja el worker solo como ejecutor. | `true` |
| `AGENDA_ADMIN_PORT` | Puerto HTTP de la administración en el worker (la API sigue en `3002`). | `3003` |
| `AGENDA_ADMIN_HOST` | Host de escucha del servidor de administración del worker. | todas las interfaces |
| `AGENDA_LOGIN_MAX_ATTEMPTS` | Máximo de intentos fallidos de login por IP+usuario antes de responder 429. | `5` |
| `AGENDA_LOGIN_WINDOW_MS` | Ventana del rate limit de login en ms. | `900000` |
| `AGENDA_SESSION_COOKIE_SECURE` | Override opcional de `Secure` para la cookie de sesión; por defecto `true` en `NODE_ENV=production`. | vacío |
| `AGENDA_ADMIN_URL` | URL pública usada por el seed del módulo para `linkAcceso` (debe terminar en `/agenda/`). | `http://localhost:3002/agenda/` |

## Permisos y acceso

- El catálogo `auth/permisos.ts` incorpora el grupo `jobs` con hojas `jobs:read` y `jobs:write`. No se creó un rol nuevo.
- `jobs:read` habilita la UI de Agendash y las consultas (`GET /agenda/api/config`, `/agenda/api`, `/agenda/api/logs`, `/agenda/api/stats`).
- `jobs:write` habilita además ejecutar ahora, reencolar/retry, pausar/reanudar, editar configuración y eliminar (también habilita la lectura para simplificar la asignación).
- Los permisos se evalúan siempre contra la **organización activa** del token/sesión (permisos globales + permisos de la organización). Al cambiar de organización en la UI el endpoint `/agenda/auth/organizacion` emite una sesión nueva y recalcula los permisos.
- Asignación sin crear roles nuevos:
  - agregar `jobs:read` y/o `jobs:write` en `permisos` de los perfiles existentes (`authPerfiles`) que correspondan a los administradores/operadores de jobs;
  - o asignarlos directamente en `authUsers.organizaciones[].permisos` / `permisosGlobales` desde el **Gestor de usuarios**.
  - Confirmar con el equipo de ANDES qué perfiles/usuarios los reciben antes de habilitar en producción.
- El seed de módulo (`npm run jobs:seed-module`) crea/actualiza de forma idempotente el módulo **Administración de Jobs** y su submódulo **Jobs programados** en `modulos`, con `permisos: ['jobs:?']` y `linkAcceso` apuntando a `${AGENDA_ADMIN_URL}`. La app Angular ya filtra módulos por `auth.getPermissions('jobs:?')`; usuarios sin permisos de jobs no ven la entrada (no requiere cambios de código en `app`).

## Sesión de la UI `/agenda`

- URLs: `http://<host>:3002/agenda/` en la API o `http://<host>:3003/agenda/` en el worker dedicado (login en `/agenda/login`).
- Login: `POST /agenda/auth/login` con `{ usuario, password, organizacion? }` reutiliza las credenciales de `authUsers`/LDAP de ANDES. Si el usuario tiene varias organizaciones activas y no envía `organizacion`, responde `requiresOrganization` con la lista para seleccionar; si tiene una sola la selecciona automáticamente.
- Cookie: `agenda_session`, `HttpOnly`, `SameSite=Strict`, `Path=/agenda`, `Secure` en producción, expiración alineada a `Auth.expiresIn` (8 h).
- Logout: `POST /agenda/auth/logout` limpia la cookie y revoca el token en memoria del proceso API.
- También se acepta el `?token=` que agrega la app Angular al abrir un `linkAcceso` externo (token `user-token-2` con organización válida), estableciendo la cookie de sesión.
- CSRF: las mutaciones autenticadas por cookie exigen `Origin` o `Referer` del mismo host (`x-forwarded-host`/`host`). Sin origen válido responden 403.
- Rate limit de login por IP+usuario; al superar el máximo responde 429.
- Los assets de Agendash 8 se sirven localmente desde `node_modules/agendash/public`; no hay CDN externo. La URL `/agenda` redirige a `/agenda/` para resolver los assets relativos.

## Catálogo y configuración persistente

- Colección **`agendaJobConfigs`** (MongoDB principal, índice único por `name`): campos `name`, `enabled`, `cron`, `timezone`, `action`, `timeoutMs`, `concurrency`, `updatedBy`, `createdAt`, `updatedAt`.
- El catálogo de metadata se arma en `jobs/agenda/catalog.ts` a partir de la lista `jobs` de `config.private.ts`:
  - `action` → `action` (ruta ejecutable por `jobs/manual.js`, p. ej. `./jobs/roboSenderJob`);
  - `when` → `cron` (se normaliza el whitespace);
  - `concurrent` → `concurrency` (booleano `true`/`false`; también se admite entero positivo en edición);
  - `timeout` → `timeoutMs` (default 600000 ms = 10 min);
  - `name` se deriva del basename del `action` (p. ej. `roboSenderJob`).
- El seed es idempotente (`$setOnInsert`): crea configuraciones faltantes con los defaults y nunca pisa cambios hechos desde la UI/API. Un job sin handler resoluble se informa como **omitido** en el reporte de migración.
- `npm run jobs:migration` imprime `{ configured, migrated, omitted, seeded }` con el detalle de acciones/crons/timeouts/concurrencia migrados y omitidos.
- En `agendaJobs` se persiste un único job recurrente (`type: single`) por nombre. Las ejecuciones manuales son jobs one-off (`type: normal`) con `data.manual=true` y no modifican la recurrencia.
- `enabled=false` cancela/elimina la recurrencia (`type: single`) sin borrar las ejecuciones manuales/históricas; al rehabilitar se vuelve a crear la recurrencia.
- Historial/estado: `agendaJobs` guarda `lastRunAt`, `lastFinishedAt`, `failedAt`, `failReason`, `failCount`, `nextRunAt`; Agenda se configura con `logging: true`, persistiendo eventos en `agenda_logs` (visible también desde Agendash en `/agenda/api/logs`).

## Cómo agregar un job

1. Crear el handler en `jobs/<nombreJob>.ts` con la firma existente (`function run(done)` / `export = run`), usando la infraestructura de `jobs/manual.js` (conexiones/servicios ya inicializados en el proceso hijo).
2. Agregar la entrada en `export const jobs = [...]` de `config.private.ts`:
   ```ts
   {
       when: '*/15 * * * * *',       // expresión cron (soporta 5 o 6 campos)
       action: './jobs/<nombreJob>', // ruta al handler compilado
       concurrent: false,            // opcional: concurrencia (default false = 1)
       timeout: 600000               // opcional: ms (default 600000)
   }
   ```
   Opcionalmente agregar una descripción legible en `KNOWN_DESCRIPTIONS` de `jobs/agenda/catalog.ts`.
3. Compilar (`npm run tsc`) y reiniciar el **worker dedicado**. Al arrancar, el seed crea la configuración faltante en `agendaJobConfigs` y sincroniza la recurrencia en `agendaJobs`.
4. Verificar con `npm run jobs:migration` (el job debe figurar en `migrated`, no en `omitted`) y administrar desde `/agenda` si hace falta ajustar cron/timeout/concurrencia.

## Wrapper de ejecución compatible

- El worker define un handler Agenda por job que ejecuta el handler existente en un proceso hijo:
  `node jobs/manual.js <action>` con `cwd` en la raíz del proyecto.
- Respeta la firma legacy `run(done)` (el hijo sale con código 0 en éxito) y registra éxito/fallo en Agenda (`lastFinishedAt`, `failedAt`, `failReason`, logs).
- Aplica `timeoutMs` de la configuración: al vencer envía `SIGTERM` al hijo y marca la ejecución como fallida, manteniendo la recurrencia programada.
- Aplica la concurrencia configurada (`false`/1 = una ejecución a la vez; `true` = permitida; número entero = máximo de ejecuciones simultáneas).
- Un fallo de un job no bloquea los demás ni cancela su programación.

## Operación de la administración

- `GET /agenda/api/config`: lista catálogo/configuraciones y reporte de migración.
- `GET /agenda/api/config/:name`: detalle de configuración.
- `PUT /agenda/api/config/:name`: editar `enabled`, `cron`, `timezone`, `timeoutMs`, `concurrency` (valida cron/zona/timeout/concurrencia; inválido → 422 y conserva lo anterior). Al guardar sincroniza la recurrencia en Agenda desde la API (sin ejecutar jobs).
- `POST /agenda/api/jobs/run-now` con `{ name }`: encola una ejecución manual one-off.
- Endpoints Agendash compatibles (mutaciones requieren `jobs:write`): `POST /agenda/api/jobs/create`, `/requeue`, `/retry`, `/delete`, `/pause`, `/resume`; `GET /agenda/api`, `/stats`, `/logs`.
- Sanitización: en respuestas de jobs y logs se enmascaran claves sensibles (`password`, `token`, `secret`, `authorization`, `email`, `dni`, `documento`, `cuil`, etc.) y se truncan strings/arrays/objetos extensos antes de enviar a la UI.
- Auditoría: cada mutación (éxito y fallo) registra en `@andes/log` (colección `jobs-admin` de `MONGO_LOGS`) actor, organización, IP, acción, job, resultado y detalle sanitizado (antes/después en edición de configuración). Ver `jobs/agenda/jobs-audit.ts`.

## Migración desde `node-schedule` y rollback

- Se retiraron la dependencia `node-schedule`, el archivo `jobs/scheduler.ts` y el script viejo de `npm run jobs`. El nuevo `npm run jobs` apunta al worker de Agenda. La convivencia se controla garantizando que **solo el worker dedicado** ejecute Agenda y que el proceso viejo (`node jobs/scheduler.js`) no quede corriendo en paralelo.
- Pasos de migración recomendados:
  1. Respaldar/verificar MongoDB >= 4 y las variables `MONGO_MAIN`/`MONGO_LOGS` de destino.
  2. Ejecutar `npm run jobs:migration`; revisar `migrated` y corregir `omitted` (handler faltante, cron inválido, etc.).
  3. Ejecutar `npm run jobs:seed-module` con `AGENDA_ADMIN_URL` público; asignar `jobs:read`/`jobs:write` a los perfiles/usuarios definidos.
  4. Detener el proceso anterior que ejecutaba `node-schedule` (`node jobs/scheduler.js`) y desplegar una única instancia de `node jobs/agenda-worker.js`. El worker puede servir la UI en `AGENDA_ADMIN_PORT` (`3003` por defecto) o deshabilitarse con `AGENDA_ADMIN_ENABLED=false` si la UI se publica solo desde la API.
  5. Verificar en `agendaJobs` que cada job tenga una sola recurrencia (`type: single`), que las réplicas de API no inicien el procesador y que la URL pública de `/agenda` (`AGENDA_ADMIN_URL`) apunte al proceso expuesto.
- Rollback: detener el worker nuevo; volver a desplegar la versión anterior de `api` con su `node-schedule`/`jobs/scheduler.ts` y activar el proceso viejo. No hace falta borrar `agendaJobConfigs`, `agendaJobs` ni `agenda_logs`: se conservan historial y configuración. No ejecutar ambos schedulers a la vez para un mismo job.

## Verificación local

```bash
npm run tsc
npm run lint
npm test
npm run jobs:migration
npm run jobs:seed-module
```

Para pruebas end-to-end locales alcanza con MongoDB + worker: configurar `MONGO_MAIN`/`MONGO_LOGS` apuntando a la base de prueba y ejecutar `AGENDA_PROCESS_EVERY_MS=500 node jobs/agenda-worker.js`; acceder a `http://localhost:3003/agenda/` (sin necesidad de levantar la API completa) y verificar login, edición de configuración, ejecución manual, historial, permisos por organización y logout. Si se levanta además la API (`node index.js`), la misma UI también está disponible en `http://localhost:3002/agenda/`.
