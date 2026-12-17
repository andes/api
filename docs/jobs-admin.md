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
- El catálogo de metadata se arma en `jobs/agenda/catalog.ts` combinando dos fuentes:
  1. El **manifiesto versionado** `jobs/agenda/legacy-jobs.ts` con los 34 entrypoints ejecutables de `jobs/` (incluido `roboSenderJob`): nombre, acción, descripción, cron placeholder `0 0 0 1 1 *` y `defaultEnabled: false`. Los helpers/scripts `especialidadExport`, `exportNexosFichaSisa`, `exportNexosSisa`, `mapaDeCamasExport`, `perinatalFechaFinEmbarazo` y `migracionPecas` quedan excluidos.
  2. La lista `jobs` de `config.private.ts`, que tiene **prioridad** sobre el manifiesto para los jobs declarados allí:
     - `action` → `action` (ruta ejecutable por `jobs/manual.js`, p. ej. `./jobs/roboSenderJob`);
     - `when` → `cron` (se normaliza el whitespace);
     - `concurrent` → `concurrency` (booleano `true`/`false`; también se admite entero positivo en edición);
     - `timeout` → `timeoutMs` (default 600000 ms = 10 min);
     - `name` se deriva del basename del `action` (p. ej. `roboSenderJob`);
     - `defaultEnabled: true` para preservar el comportamiento actual de los jobs configurados.
- Los entrypoints del manifiesto no declarados en `config.private.ts` se siembran con `enabled: false` y el cron placeholder; si se configuran en `config.private.ts` prevalecen los valores de esa entrada.
- El seed es idempotente (`$setOnInsert`): crea configuraciones faltantes con los defaults (`enabled` según `defaultEnabled`) y nunca pisa cambios hechos desde la UI/API. Un job sin archivo o sin exportación de función ejecutable se informa como **omitido** en el reporte de migración.
- `npm run jobs:migration` imprime `{ configured, migrated, omitted, seeded }` con el detalle de acciones/crons/timeouts/concurrencia migrados y omitidos. `configured` cuenta las entradas evaluadas del catálogo (incluidos los omitidos).
- En `agendaJobs` se persiste un único job recurrente (`type: single`) por nombre. Las ejecuciones manuales son jobs one-off (`type: normal`) con `data.manual=true` y no modifican la recurrencia.
- `enabled=false` cancela/elimina la recurrencia (`type: single`) sin borrar las ejecuciones manuales/históricas; al rehabilitar se vuelve a crear la recurrencia.
- Historial/estado: `agendaJobs` guarda `lastRunAt`, `lastFinishedAt`, `failedAt`, `failReason`, `failCount`, `nextRunAt`; Agenda se configura con `logging: true`, persistiendo eventos en `agenda_logs` (visible también desde Agendash en `/agenda/api/logs`).

## Jobs migrados y habilitación

Los 34 entrypoints del manifiesto se siembran en `agendaJobConfigs`. `roboSenderJob` mantiene `enabled: true` cuando está declarado en `config.private.ts`; los 33 jobs legacy nuevos se crean con `enabled: false` y cron placeholder `0 0 0 1 1 *`, sin recurrencia activa en `agendaJobs` hasta que se habiliten desde `/agenda`:

| Job | Acción | Descripción | Enabled inicial |
|---|---|---|---|
| `actualizarAgendasJob` | `./jobs/actualizarAgendasJob` | Actualiza tipos de turno y estados de agendas del día anterior | `false` |
| `actualizarCarpetasJob` | `./jobs/actualizarCarpetasJob` | Migra carpetas de pacientes desde SIPS a ANDES | `false` |
| `actualizarEstadosAgenda` | `./jobs/actualizarEstadosAgenda` | Actualiza estados de agendas para un rango de fechas histórico | `false` |
| `actualizarEstadosDispensa` | `./jobs/actualizarEstadosDispensa` | Actualiza estados de dispensa de recetas notificadas en la app | `false` |
| `actualizar-inscriptos-fallecidos` | `./jobs/actualizar-inscriptos-fallecidos` | Marca como fallecidos los inscriptos de vacunación según el servicio de fallecidos | `false` |
| `actualizar-inscriptosJob` | `./jobs/actualizar-inscriptosJob` | Completa fecha y prestación de vacunación en inscripciones existentes | `false` |
| `actualizarTurnosDelDiaJob` | `./jobs/actualizarTurnosDelDiaJob` | Actualiza los turnos del día en las agendas | `false` |
| `actualizarTurnosMobile` | `./jobs/actualizarTurnosMobile` | Actualiza la información de turnos para la app mobile | `false` |
| `campaniasSaludJob` | `./jobs/campaniasSaludJob` | Envía notificaciones push de campañas de salud vigentes | `false` |
| `censoMensualJob` | `./jobs/censoMensualJob` | Calcula y almacena el censo mensual de internación | `false` |
| `CIT-219` | `./jobs/CIT-219` | Codifica turnos ambulatorios validados con diagnósticos faltantes | `false` |
| `demanda-insatisfecha-corregir` | `./jobs/demanda-insatisfecha-corregir` | Cierra demandas insatisfechas cuando existe un turno asignado | `false` |
| `desactivarUsuarios` | `./jobs/desactivarUsuarios` | Desactiva organizaciones de usuarios sin actividad reciente | `false` |
| `encuestaSatisfaccion` | `./jobs/encuestaSatisfaccion` | Envía encuestas de satisfacción a pacientes | `false` |
| `exportCovid19` | `./jobs/exportCovid19` | Exporta prestaciones de COVID-19 al sistema de vigilancia | `false` |
| `farmaciasJob` | `./jobs/farmaciasJob` | Descarga turnos y datos de farmacias para el período próximo | `false` |
| `fueraDeAgendaJob` | `./jobs/fueraDeAgendaJob` | Exporta prestaciones ambulatorias fuera de agenda a PECAS | `false` |
| `jobEspecialidadExport` | `./jobs/jobEspecialidadExport` | Exporta profesionales y especialidades a BI | `false` |
| `jobExportFichasSnvsSisa` | `./jobs/jobExportFichasSnvsSisa` | Exporta fichas SNVS a SISA | `false` |
| `jobExportNexosSisa` | `./jobs/jobExportNexosSisa` | Exporta nexos de casos a SISA | `false` |
| `jobLAMP` | `./jobs/jobLAMP` | Importa resultados LAMP pendientes de epidemiología | `false` |
| `jobMapaDeCamasExport` | `./jobs/jobMapaDeCamasExport` | Exporta el mapa de camas y altas a BI | `false` |
| `jobRecetaControl` | `./jobs/jobRecetaControl` | Genera recetas faltantes desde controles de recetas pendientes | `false` |
| `pecasConsolidadoJob` | `./jobs/pecasConsolidadoJob` | Consolida los datos de PECAS del día anterior | `false` |
| `perfilesJob` | `./jobs/perfilesJob` | Actualiza los perfiles de usuarios según sus permisos | `false` |
| `perinatalUpdateJob` | `./jobs/perinatalUpdateJob` | Actualiza fechas de fin de embarazo en carnets perinatales | `false` |
| `recordarTurnosJob` | `./jobs/recordarTurnosJob` | Encola y envía recordatorios de turnos por SMS | `false` |
| `recordatorioAgendaJob` | `./jobs/recordatorioAgendaJob` | Encola y envía recordatorios de turnos por SMS (alias legacy) | `false` |
| `recordatorioTurnos` | `./jobs/recordatorioTurnos` | Envía recordatorios de turnos de agendas próximas | `false` |
| `roboSenderJob` | `./jobs/roboSenderJob` | Envía notificaciones y mensajes programados (email, SMS, push, exportaciones) | `true` si está en `config.private.ts` |
| `vencimientoPrestacion` | `./jobs/vencimientoPrestacion` | Marca como vencidas las prestaciones pendientes o en auditoría | `false` |
| `vencimientoRecetas` | `./jobs/vencimientoRecetas` | Actualiza recetas pendientes a vigentes y vigentes a vencidas | `false` |
| `verificaMatriculasGrado` | `./jobs/verificaMatriculasGrado` | Verifica y actualiza vencimiento de matrículas de grado | `false` |
| `verificaMatriculasPosgrado` | `./jobs/verificaMatriculasPosgrado` | Verifica y actualiza vencimiento de matrículas de posgrado | `false` |

### Habilitar o reprogramar un job

1. Ejecutar `npm run jobs:migration` con las variables `MONGO_MAIN`/`MONGO_LOGS` del entorno y revisar que los 34 jobs figuren en `migrated` y `omitted` esté vacío.
2. Ingresar a `/agenda/` con un usuario que tenga `jobs:read` y `jobs:write`.
3. Editar el job, definir un `cron` real (por ejemplo `0 3 * * * *`), ajustar `timezone`, `timeoutMs` y `concurrency`, y guardar con `enabled: true`. Al guardar se sincroniza la recurrencia en `agendaJobs`; deshabilitarlo cancela la recurrencia sin borrar ejecuciones históricas.
4. Verificar en la UI el historial y que `agendaJobs` tenga una única recurrencia `type: single` para el job.
5. Para ejecuciones puntuales usar "ejecutar ahora" (`POST /agenda/api/jobs/run-now` con `{ name }`), que no modifica la recurrencia.

### Jobs parametrizados y observaciones

- `exportCovid19`, `fueraDeAgendaJob`, `jobRecetaControl` y `jobExportNexosSisa` leen argumentos de línea de comandos o la variable `HORAS`. Desde `/agenda` se ejecutan con sus **valores por defecto** (`jobs/manual.js <action>` sin argumentos adicionales); la configuración de parámetros por ejecución queda fuera de este cambio.
- `recordarTurnosJob` y `recordatorioAgendaJob` tienen lógica prácticamente duplicada; se conservan ambos nombres por compatibilidad.
- `actualizarEstadosAgenda` mantiene fechas hardcodeadas de 2018 y `CIT-219` es un proceso puntual; ambos se exponen deshabilitados por defecto y conviene revisarlos antes de habilitarlos en producción.

## Cómo agregar un job

1. Crear el handler en `jobs/<nombreJob>.ts` con una firma compatible con `jobs/manual.js`: `export = run` donde `run` recibe `done` (`function run(done)`) o devuelve una `Promise` (`async function run(done)`), usando la infraestructura de `jobs/manual.js` (conexiones/servicios ya inicializados en el proceso hijo).
2. Agregar la entrada en el manifiesto versionado de `jobs/agenda/catalog.ts` (o en `export const jobs` de `config.private.ts` si es un job específico del entorno):
   ```ts
   {
       name: '<nombreJob>',
       action: './jobs/<nombreJob>',
       description: 'Descripción legible del job',
       defaultCron: '0 0 0 1 1 *',   // placeholder válido; se edita desde /agenda
       defaultEnabled: false         // los jobs nuevos nacen deshabilitados
   }
   ```
   Si se declara en `config.private.ts`, la entrada tiene prioridad y conserva `concurrent`/`timeout`:
   ```ts
   {
       when: '*/15 * * * * *',       // expresión cron (soporta 5 o 6 campos)
       action: './jobs/<nombreJob>', // ruta al handler compilado
       concurrent: false,            // opcional: concurrencia (default false = 1)
       timeout: 600000               // opcional: ms (default 600000)
   }
   ```
3. Compilar (`npm run tsc`) y reiniciar el **worker dedicado**. Al arrancar, el seed crea la configuración faltante en `agendaJobConfigs` y sincroniza la recurrencia en `agendaJobs` solo si está habilitada.
4. Verificar con `npm run jobs:migration` (el job debe figurar en `migrated`, no en `omitted`) y administrar desde `/agenda` si hace falta ajustar cron/timeout/concurrencia.

## Wrapper de ejecución compatible

- El worker define un handler Agenda por job que ejecuta el handler existente en un proceso hijo:
  `node jobs/manual.js <action>` con `cwd` en la raíz del proyecto.
- `jobs/manual.ts` soporta el contrato dual:
  - **callback `done`**: `done()` termina con código 0; `done(error)` informa el error y termina con código 1;
  - **promesa**: si el handler devuelve una `Promise`/thenable, `manual.ts` la espera y termina con 0 al resolverse o con 1 al rechazarse;
  - un throw síncrono termina con código 1 con el motivo en stderr;
  - una segunda llamada a `done` o la resolución posterior de la promesa se ignoran (finalización única).
- Ejemplo de handler con callback:
  ```ts
  async function run(done) {
      try {
          await tareaDelJob();
          done();
      } catch (error) {
          done(error);
      }
  }
  export = run;
  ```
- Ejemplo de handler basado en promesa (equivale al anterior; `manual.ts` finaliza al resolver o rechazar):
  ```ts
  async function run() {
      await tareaDelJob();
  }
  export = run;
  ```
- Agenda registra éxito/fallo en `lastFinishedAt`, `failedAt`, `failReason` y logs: el wrapper considera fallo todo cierre con código distinto de 0 o señal e incluye en `failReason` el detalle emitido por el handler en stderr.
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
