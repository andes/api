---
tags:
  - rup
  - turnos
  - mapa-agendas
scope:
  - api
  - app
---

# ADR 0003: Mapa de agendas en RUP (notas, colores, filtro por servicio intermedio y UX semanal)

- **Estado:** Aceptado
- **Fecha:** 2026-11-26
- **Repos afectados:** `api`, `app`
- **Documento de referencia (comportamiento end-to-end):** [`docs/mapa-agenda-module.md`](../../../docs/mapa-agenda-module.md)
- **Tareas de producto (detalle):** [`docs/mapa-agenda/task/`](../../../docs/mapa-agenda/task/)

> **Este documento es vivo.** Cambios en `notas-agenda`, `mapa-agenda-colores`, el filtro
> `servicioIntermedio` en listados de agenda, en `populate=prestaciones`, en permisos RUP del mapa
> o en la UX de vista semana (grilla, detalle del turno, refresh) deben actualizar este ADR.

## Contexto

En el módulo **RUP** se necesita un **calendario operativo** de turnos (vista mes y semana) análogo al de citas (`/citas/mapa_agendas`), montado en `/rup/mapa_agendas`, con permisos `rup:tipoPrestacion:?` y, cuando corresponde, `rup:servicio-intermedio:?`.

Además del listado de agendas, el mapa RUP exige:

1. **Filtrar agendas** por los conceptos SNOMED asociados al **servicio intermedio** elegido (no por los tipos que el cliente conoce).
2. **Notas de calendario** por día y franja horaria, visibles en la grilla semanal, **independientes** de `turno.nota` y de `AgendaSchema.nota`.
3. **Colores por `conceptId` SNOMED** para las barras del mes, sin depender solo del campo legacy `color` en conceptos turneables, y con reglas por alcance **global / organización / profesional**.
4. **Dar turno desde un slot** (principalmente UI) que reutiliza el `GET` genérico de agendas con ventana temporal acotada.
5. **Vista semanal como entrada habitual** del calendario, con carga HTTP acotada a la semana visible, refresh silencioso y grilla de 24 h con layout de turnos/notas solapados.
6. **Operación sobre turnos asignados** desde la grilla semanal: detalle del turno, indicadores de prestación/asistencia, hover, búsqueda por paciente e iniciar/continuar prestación o registrar asistencia sin abandonar el mapa (salvo navegación a ejecución/validación RUP).

La app consume estos contratos desde `MapaAgendaModule` (`MapaAgendasService`, `NotaAgendaService`, `MapaAgendaColoresService`, `DarTurnoSlotService`, `DetalleTurnoAccionesService`). Ver diagrama y flujos en el documento de referencia.

**Relacionado:** [ADR 0002: Ámbito de origen en turnos y prestaciones](../adr-ambito-origen-en-turnos-y-prestaciones.md) — el mapa puede mostrar y enviar `ambitoOrigen` en asignación de turno; no altera el modelo de este ADR.

## Decisión

### 1. Sin recurso REST dedicado “mapa de agendas”

El calendario **no** define un endpoint propio. Sigue usando el listado existente:

- `GET /api/modules/turnos/agenda` (y `GET …/agenda/:id` donde aplique) en `api/modules/turnos/routes/agenda.ts`.

El cliente acota el listado por **semana** o **mes** (`fechaDesde` / `fechaHasta` en días completos, criterio de contención ya soportado por la API) o, en dar-turno-slot, por slot (`rango`, `desde`, `hasta`). La lógica de armado del calendario vive en la app (`MapaAgendasService.cargarCalendario` / `refrescarCalendario`).

**Motivo:** evitar duplicar consultas y permisos; el mapa es una vista sobre agendas ya modeladas.

### 2. Filtro `servicioIntermedio` en listado de agendas

Cuando el query incluye `servicioIntermedio`:

- La API exige permiso `rup:servicio-intermedio:<id>`; sin permiso → `403`.
- Resuelve conceptos del servicio vía `ServicionIntermedioCtr.getConceptosFromIds` y filtra agendas cuyos bloques tengan `tipoPrestaciones.conceptId` en ese conjunto.
- Servicio inexistente → `404`; servicio sin tipos → `[]`.
- El cliente **no** envía la lista de `tipoPrestacion`; el servidor es la fuente de verdad del recorte.

Si **no** se envía `servicioIntermedio` y tampoco `tipoPrestacion` ni `teleConsulta`, el listado sigue **excluyendo** agendas de prestaciones marcadas como teleconsulta (comportamiento previo del módulo turnos).

### 3. `populate=prestaciones` en listado de agendas

Opcional en `GET /agenda` (sin `:id`):

- El servidor agrega en una sola consulta prestaciones por `solicitud.turno` y adjunta `turno.prestacion` (singular, como mucho una por turno) en turnos no `disponible` y en sobreturnos.
- El `find` **excluye** prestaciones con `estadoActual.tipo` `anulada` o `modificada`; si solo existían esas filas, el turno queda sin `prestacion`.
- Proyección acotada (sin registros de solicitud/ejecución). Si la consulta falla, el listado responde igual **sin** `turno.prestacion`.
- En `GET /agenda/:id` el query `populate` se **ignora**.

**Motivo:** el mapa, la grilla semanal (bordes de prestación), el sidebar de detalle y las acciones RUP pueden leer estado de prestación/asistencia sin N+1; no cambia el contrato base del documento agenda.

### 4. Notas de calendario: colección y API propias

Las notas del mapa RUP son un dominio nuevo, no extensiones de turno o agenda:

| Aspecto | Decisión |
|---------|----------|
| Colección | `notas-agenda` (`NotaAgendaSchema`, `api/modules/turnos/nota-agenda/`) |
| Montaje | `app.use('/api/modules/turnos', NotaAgendaRouter)` |
| Campos clave | `organizacion` (solo servidor), `fecha` (inicio de día), `horaInicio`, `horaFin` (mismo día calendario), `servicioIntermedio`, `texto` (≤ 500, trim) |
| Índice | `{ organizacion._id, fecha, servicioIntermedio._id }` |

**Autorización** (`rup:servicio-intermedio`):

- Búsqueda sin `servicioIntermedio` en query: si el usuario no tiene ningún permiso de servicio intermedio → `[]` sin buscar; con `*` sin filtro de servicio; con ids → `$in` sobre `servicioIntermedio._id`.
- Alta/edición/búsqueda con servicio: `servicioPermitido` — id inválido o servicio ausente en catálogo → `404`; sin permiso sobre ese id → `403`.
- `GET` / `PATCH` / `DELETE` por id (`autorizarNota`): nota de otra org, id inválido o sin permiso sobre el servicio de la nota → **`404`** (no revelar existencia ni gap de permiso).

**Carga en app:** solo en modo RUP (`/rup/mapa_agendas`); en `/citas/mapa_agendas` no se llama a `notas-agenda`.

### 5. Colores SNOMED: colección `mapa-agenda-colores`

Separar **presentación del mapa** del catálogo TM (`conceptos-turneables`):

| Aspecto | Decisión |
|---------|----------|
| Colección | `mapa-agenda-colores` — un color por `conceptId` y **alcance exclusivo**: `global` \| `organizacion` \| `profesional` |
| Unicidad | `(conceptId, alcance, organizacion, profesional)` con coherencia de campos por alcance |
| Lectura del mapa | `GET …/mapa-agenda-colores/resolver` — merge en servidor con precedencia **profesional > organizacion > global**; solo `activo: true` |
| Fallback cliente | `color` del resolver gana sobre `conceptoTurneable.color`; reglas del resolver pueden incluir conceptos no turneables |
| CRUD | Mismas rutas REST bajo `/api/modules/turnos/mapa-agenda-colores`; permisos de escritura por alcance (`tm:…:global:write`, `turnos:…:organizacion:write`, etc.) |
| Query `servicioIntermedio` en `resolver` | Reservado; la API **aún no** filtra por servicio (v2 documentado en referencia) |

**Motivo:** procedimientos del servicio intermedio u otros SNOMED en agenda pueden no estar en conceptos turneables; el mes oculta prestaciones sin color resoluble.

### 6. Permisos de “ver mapa” (API)

Lectura de `resolver` y búsqueda de colores exigen al menos uno de:

- `rup:servicio-intermedio:?`
- `rup:tipoPrestacion:?`
- `turnos:planificarAgenda:prestacion:?`

Alineado con quién puede entrar a `/rup/mapa_agendas` o `/citas/mapa_agendas`.

### 7. Dar turno desde slot (contrato API)

Sin endpoints nuevos:

- Listado de agendas en el slot: mismo `GET /agenda` con `rango=true` y `desde`/`hasta` del slot; mismas reglas de `servicioIntermedio` y estados.
- Asignación: `PATCH /modules/turnos/turno/:idTurno/bloque/:idBloque/agenda/:idAgenda` (incluye `ambitoOrigen` opcional según ADR 0002).

**Turno doble:** el sidebar «Dar turno» puede marcar turno doble cuando las reglas de bloque lo permiten (`permitirTurnoDoble`); la asignación usa `PATCH …/agenda/:id` con `op: 'darTurnoDoble'` (operación ya existente en turnos). La grilla semanal muestra turnos con `estado === 'turnoDoble'` con duración extendida según bloque.

Agendas dinámicas, sobreturnos fuera de doble y reasignación suspendida siguen fuera del alcance del slot.

### 8. Vista semanal por defecto, alternancia y refresh (app)

| Aspecto | Decisión |
|---------|----------|
| Vista inicial | Al entrar a `/citas/mapa_agendas` o `/rup/mapa_agendas`, la grilla **semana** de la semana que contiene `diaInicio` (hoy). `verSemana = true`, `verMes = false`. |
| Carga por alcance | `MapaAgendasService.cargarCalendario(fecha, 'semana' \| 'mes')`: semana → `fechaDesde`/`fechaHasta` de los 7 días según primer día de semana (§9); mes → límites mensuales. Sin caché entre vistas ni reentradas (`resetParaNuevaVisita` en el shell). |
| Alternancia | Un botón con etiqueta dinámica («Mes» / «Semana») conmuta vista y dispara **siempre** refetch del alcance correspondiente. Desde el mes, el ícono por fila sigue abriendo la semana de esa fila. |
| Refresh automático | Cada `MAPA_AGENDAS_AUTO_REFRESH_MS` (180000 ms = 3 min), silencioso: solo `GET /agenda` + notas RUP del rango activo; reutiliza conceptos turneables y colores en memoria. No corre con pestaña oculta, sidebar abierto (`accion !== null`) ni carga en vuelo. Se cancela al destruir el shell. |

**Motivo:** menos datos en el uso habitual; el calendario se mantiene al día sin recargar la página.

### 9. Calendario de semana: primer día, grilla 24 h, layout flotante (app)

| Aspecto | Decisión |
|---------|----------|
| Primer día de semana | Constante `MAPA_AGENDAS_PRIMER_DIA_SEMANA` en `mapa-agendas.constants.ts` (hoy `domingo`), expuesta vía `MapaAgendasPreferenciasService`. Encabezados y rangos HTTP usan `semana-calendario.util.ts` (independiente del locale global de Moment). |
| Ventana horaria | Grilla 00:00–24:00 (`MAPA_AGENDAS_GRILLA_HORA_INICIO` / `HORA_FIN`), filas cada `MAPA_AGENDAS_GRILLA_INTERVALO_MIN` (30 min por defecto). Cabecera de días y columna de horas **sticky** dentro de `.semana-scroll`. |
| Scroll inicial | Al cargar o navegar semana explícitamente: scroll a la hora actual con margen; si la semana visible no incluye hoy, ancla ~08:00. El refresh automático **no** resetea el scroll. |
| Turnos y notas | Posicionamiento absoluto por día (`mapa-agenda-semana-layout.util.ts`): turnos simultáneos en subcolumnas horizontales; notas RUP en capa inferior (`.semana-dia-eventos--notas`). Turnos `asignado` y `turnoDoble` con color SNOMED resoluble. |
| Solape turno–nota | Si un turno tapa temporalmente una nota, clase `paciente--con-nota-solapada` con franja inferior ámbar (`#ff8f00`). |

### 10. Indicadores visuales en la grilla semanal (app)

| Indicador | Regla |
|-----------|--------|
| Prestación en ejecución | Borde izquierdo celeste (`ejecucion`), vía `estadoPrestacionParaMapa` + `populate=prestaciones`. |
| Prestación validada | Borde izquierdo verde (`validada`). |
| Sin prestación o otro estado | Sin borde de estado (v1). |
| Asistencia sin prestación activa | Íconos Plex en el bloque: `account-check` (asistió) / `account-remove` (no asistió); ocultos si hay borde de prestación 03. |
| Búsqueda paciente | Turnos que no coinciden con el filtro: `paciente--busqueda-sin-coincidencia` (opacidad + escala de grises); no se ocultan. |

La vista **mes** y el sidebar «detalle del día» del mes no incorporan estos indicadores en v1.

### 11. Sidebar «Detalle del turno» y acciones (app)

| Aspecto | Decisión |
|---------|----------|
| Apertura | Solo desde un bloque de turno en **vista semana** → `accion === 'detalleTurno'`, título «Detalle del turno». El mes conserva el listado «detalle del día» sin cambios. |
| Contenido | `DetalleTurnoComponent`: `paciente-detalle` (ficha vía `GET /core-v2/mpi/pacientes/:id` bajo demanda, cache por visita), ámbito, fecha/hora, procedimiento, badge de prestación **o** asistencia (nunca ambos), profesional, organización, espacio y nota del turno. |
| Acciones | Misma botonera en citas y RUP: iniciar / continuar prestación (confirmación + HUDS si aplica → `/rup/ejecucion/:id`), ver resumen si `validada` → `/rup/validacion/:id`, dar asistencia, marcar ausencia y revertir. Tras acciones que permanecen en el mapa, recarga del alcance activo y sincronización del turno en sidebar y grilla. |
| Permisos en cliente | Prestación: `rup:tipoPrestacion:?` (y reglas de agenda hoy / no cerrada). Asistencia: botones condicionados a `turnos:turnos:registrarAsistencia`. |

**API de asistencia:** sin ruta nueva; `PATCH /modules/turnos/agenda/:id` con `op` `darAsistencia`, `noAsistio` o `sacarAsistencia` (comportamiento existente del módulo turnos). La validación de permiso de asistencia queda en la **app** al armar la botonera; el handler de agenda no agrega un gate distinto para esas operaciones.

### 12. Hover en turnos (app)

Overlay CDK (`MapaHoverService`, directiva `mapaHover` / `mapaHoverTurno`) sobre bloques `.paciente`: panel con datos resumidos (paciente, horario, procedimiento, ámbito, nota, estado) tras `MAPA_AGENDA_HOVER_DELAY_MS`, sin reemplazar clic al detalle.

### 13. Búsqueda de paciente en vista semana (app)

`plex-text` en el shell con debounce `MAPA_AGENDAS_BUSQUEDA_PACIENTE_DEBOUNCE_MS`. Coincidencia por **tokens** sobre nombre, alias, documento y CUIL normalizados (`mapa-buscar-paciente.util.ts`). No filtra notas ni cierra sidebars; convive con refresh y layout de subcolumnas.

## Alternativas consideradas

| Alternativa | Por qué se descartó |
|-------------|---------------------|
| Endpoint `GET /mapa-agendas` que devuelva calendario pre-armado | Duplica lógica de negocio hoy en cliente; acopla API a una sola UX. |
| Reutilizar `turno.nota` o `agenda.nota` para notas de calendario | Semántica distinta (bloqueo visual multi-turno por servicio); mezclaría con notas clínicas/administrativas del turno. |
| Solo `conceptoTurneable.color` | No cubre SNOMED del servicio intermedio ni alcance por org/profesional. |
| `403` en nota por id sin permiso | Filtraría existencia del recurso; se prefirió `404` homogéneo con nota de otra organización. |

## Consecuencias

**Positivas**

- Tres extensiones acotadas en turnos (`agenda` query, `notas-agenda`, `mapa-agenda-colores`) sin fork del modelo de agenda.
- Permisos RUP de servicio intermedio centralizados en servidor para agendas y notas.
- Colores y notas auditables (`AuditPlugin`) y evolucionables sin tocar TM.

**Negativas / deuda**

- El mapa depende de múltiples `forkJoin` en cliente; fallos parciales (notas, resolver) degradan a `[]` sin error visible uniforme en API.
- `resolver` sin filtro por `servicioIntermedio` puede resolver más conceptos de los estrictamente necesarios para un servicio.
- `populate=prestaciones` en cada refresh (~3 min) mantiene costo API proporcional al rango y a los turnos no disponibles.
- Turnos sin color SNOMED resoluble no se dibujan en semana: detalle, hover y búsqueda no alcanzan esos turnos en grilla.
- Gate de `turnos:turnos:registrarAsistencia` solo en cliente para acciones desde el mapa; el `PATCH` de agenda sigue el modelo general del gestor de turnos.
- Documentación operativa dispersa: este ADR + `docs/mapa-agenda-module.md` + `docs/mapa-agenda/task/` + planes en `docs/plans/mapa-agenda-*.md`.

**Operación**

- ABM de colores en app TM: `/tm/mapa-agenda-colores` (no parte del flujo `/rup/mapa_agendas`).
- Script opcional de migración desde `conceptoTurneable.color` a alcance global: `api/scripts/mapa-agenda-colores-migrar-concepto-turneable.ts`.

## Referencias de implementación (API)

| Pieza | Ubicación |
|-------|-----------|
| Listado agenda + `servicioIntermedio` + `populate` | `api/modules/turnos/routes/agenda.ts`, `controller/agenda-prestaciones` |
| Asistencia / turno doble en agenda | `PATCH …/agenda/:id` — ops `darAsistencia`, `noAsistio`, `sacarAsistencia`, `darTurnoDoble` en `api/modules/turnos/routes/agenda.ts` |
| Notas | `api/modules/turnos/nota-agenda/` |
| Colores | `api/modules/turnos/mapa-agenda-colores/` |
| Montaje | `api/initialize.ts` |

## Referencias de implementación (app)

| Pieza | Ubicación |
|-------|-----------|
| Shell, refresh, búsqueda, detalle | `app/.../mapa-agendas/mapa-agendas.component.ts` |
| Carga semana/mes y refresh parcial | `app/.../mapa-agendas/mapa-agendas.service.ts` |
| Grilla semanal, layout, scroll | `app/.../mapa-agendas/mapa-agenda-semana.component.ts`, `mapa-agenda-semana-layout.util.ts`, `mapa-agenda-semana-scroll.util.ts` |
| Constantes (refresh, grilla, primer día) | `app/.../mapa-agendas/mapa-agendas.constants.ts`, `semana-calendario.util.ts` |
| Detalle y acciones | `app/.../mapa-agendas/detalle-turno/`, `detalle-turno-acciones.service.ts`, `detalle-turno-acciones.util.ts` |
| Bordes prestación / asistencia | `mapa-prestacion-estado.util.ts`, `mapa-asistencia-indicador.util.ts` |
| Hover CDK | `app/.../mapa-agendas/hover/` |
| Dar turno y turno doble | `app/.../mapa-agendas/dar-turno-slot/` |
| Búsqueda paciente | `mapa-buscar-paciente.util.ts` |

## Historial de cambios del documento

| Fecha | Cambio |
|-------|--------|
| 2026-11-26 | Versión inicial a partir de `docs/mapa-agenda-module.md`. |
| 2026-12-11 | Vista semanal por defecto, refresh 3 min, grilla 24 h, layout flotante, detalle del turno, indicadores prestación/asistencia, hover, búsqueda paciente, turno doble y acciones RUP/asistencia desde el mapa. |