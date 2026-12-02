---
tags:
  - rup
  - turnos
scope:
  - api
  - app
---

# ADR 0002: Ámbito de origen en turnos y prestaciones

- **Estado:** Aceptado
- **Fecha:** 2026-10-30 (última revisión: 2026-12-01)
- **Repos afectados:** `api`, `app`
- **PRs:** andes/api#2340, andes/app#3441

> **Este documento es vivo.** Los cambios que afecten el almacenamiento, la validación o la
> selección de `ambitoOrigen` en turnos o prestaciones deben actualizar este ADR.

## Contexto

Es necesario registrar si una atención es ambulatoria, de internación o de guardia. Ese
concepto ya existe como `solicitud.ambitoOrigen` en las prestaciones, y la HUDS lo usa para
mostrar los registros por ámbito. Por eso no se introduce un campo paralelo.

`ambitoOrigen` no es solo informativo: en master varias partes del sistema lo usan para decidir.

| Consumidor | Uso |
|---|---|
| app `puntoInicio` | lista y busca prestaciones con `ambitoOrigen: 'ambulatorio'` |
| app `prestacionEjecucion` / `prestacionValidacion` | layout, acceso a HUDS y "Volver" según `=== 'ambulatorio'` |
| app `hudsBusqueda` | filtra el listado por ámbito (ambulatorio / internación) |
| api `solicitudes.controller` | `turneable` solo si `ambitoOrigen === 'ambulatorio'` |
| api `historialCitasController`, job `CIT-219` | filtran `'ambulatorio'` |
| api `procesarAgendas` (estadística) | agrupa por `ambitoOrigen` |
| api `schemas/prestacion` | `inicio` = `internacion` si `ambitoOrigen === 'internacion'` |

## Decisión

### 1. Un único concepto: `ambitoOrigen`

Valores `ambulatorio | internacion | guardia` (`modules/rup/ambito-origen.ts`).

- **Caso normal:** el valor llega con la solicitud (`solicitud.ambitoOrigen`).
- **Elegido por el usuario:** se informa en el **turno** o sobreturno (`ambitoOrigen`,
  opcional) o en la **prestación** fuera de agenda o de servicio intermedio
  (`PATCH /prestaciones/:id` con `op: 'estadoPush'` y `ambitoOrigen`, que actualiza
  `solicitud.ambitoOrigen`).
- No existe `condicionPaciente` ni `procedencia`. Entre el 2026-11-20 y el 2026-12-01 hubo un
  campo `procedencia` separado. Se revirtió por decisión de producto (ver Historial).

### 2. El select solo aparece si el tipo de prestación lo permite

Nuevo campo en el concepto turneable (`core/tm/schemas/tipoPrestacion.ts`):

```ts
permiteElegirAmbito: { type: Boolean, required: false, default: false }
```

- **`true`:** se muestra el select "Ámbito de origen" al dar turno, dar sobreturno, asignar turno
  desde RUP, crear una prestación fuera de agenda y dar de alta un servicio intermedio.
- **`false` o ausente:** no se muestra el select. El comportamiento es el de master.
- No se reutiliza el campo `ambito: [String]` del concepto: ese campo dice en qué ámbitos se ofrece
  la prestación y filtra los selects de tipo de prestación, así que cambiarlo alteraría conceptos
  existentes.
- La app consulta el flag por `conceptId` (`ConceptosTurneablesService.permiteElegirAmbito`),
  porque el `tipoPrestacion` guardado en agendas y turnos es una copia que no trae la configuración.
- No hay ABM de conceptos turneables. Se habilita por base de datos:

```js
db.conceptoTurneable.updateMany(
    { conceptId: { $in: ['<conceptId>', '...'] } },
    { $set: { permiteElegirAmbito: true } }
);
```

### 3. Sin elección, criterio de master

Si el usuario no elige ámbito (o el select no se muestra), se guarda el ámbito de siempre:
punto de inicio y turnos → `ambulatorio`; mapa de camas → `internacion`. Nunca se envía `null`:
`PrestacionesService.crearPrestacion` aplica `ambitoOrigen || 'ambulatorio'`, porque el valor por
defecto del parámetro no cubre `null` (ese `null` causó el error reportado en la review de app#3441).

### 4. El punto de inicio no pierde turnos

Un turno iniciado con ámbito `internacion` o `guardia` genera una prestación que no es
`ambulatorio`. Para que no desaparezca del punto de inicio (turno "no iniciado", "Iniciar" →
`ya_iniciada`), `GET /modules/rup/prestaciones` acepta `incluirConTurno=true` junto con
`ambitoOrigen`:

```
{ $or: [ { 'solicitud.ambitoOrigen': <ambitoOrigen> }, { 'solicitud.turno': { $ne: null } } ] }
```

(`filtroAmbitoOrigen` en `modules/rup/ambito-origen.ts`, con tests contra Mongo en memoria.)
Las prestaciones del mapa de camas no tienen turno, así que siguen fuera del punto de inicio,
igual que en master.

### 5. HUDS: guardia

El filtro "guardias" de la HUDS lista, además del concepto de guardia y los CDA, las prestaciones
con `ambitoOrigen === 'guardia'`. Esas prestaciones no se listan en "prestaciones", cuyo selector
solo alterna ambulatorio / internación.

### Validaciones

- La creación de prestaciones valida `solicitud.ambitoOrigen` si viene informado.
- `estadoPush` con `ambitoOrigen` rechaza valores inválidos, prestaciones validadas y
  prestaciones asociadas a un evento (`trackId`).
- La asignación de turnos y la creación de sobreturnos rechazan valores inválidos. Los
  valores vacíos o nulos se tratan como no informado.
- Al liberar o reutilizar un turno se limpia `ambitoOrigen`.

## Consecuencias

- Un solo enum y un solo nombre en turno, solicitud y prestación.
- El esquema de `solicitud.ambitoOrigen` no restringe valores con `enum` para no invalidar
  documentos existentes; la validación está en las rutas.
- Al leer, la precedencia es `solicitud.ambitoOrigen`, luego el del turno, y por defecto
  `ambulatorio`.
- **Para confirmar con producto:** una prestación de turno guardada como `internacion` o `guardia`
  deja de contar en lo que filtra solo `'ambulatorio'`: historial de citas, la regla `turneable` de
  solicitudes, el job CIT-219 y la estadística ambulatoria. Se espera que sea así, porque se registra
  el ámbito real. Si alguno de esos consumidores debe seguir contándolas, se ajusta en un ticket aparte.
- Los conceptos existentes no cambian de comportamiento hasta que se les habilita
  `permiteElegirAmbito`.

## Historial de cambios del documento

| Fecha | Cambio |
|---|---|
| 2026-10-30 | Versión inicial. |
| 2026-11-04 | Se unifica `condicionPaciente` en `ambitoOrigen` por review del PR. |
| 2026-11-20 | Se separa la procedencia elegida por el usuario en `procedencia` (api `d9ce39ab`, app `52220092`). |
| 2026-12-01 | Producto pide volver a `ambitoOrigen` (incluido `guardia`); se revierten los commits del 2026-11-20. Se agrega `permiteElegirAmbito` por tipo de prestación, el criterio de master cuando no se elige, `incluirConTurno` para el punto de inicio y el filtro de guardia en la HUDS (review de app#3441, 2026-11-24). |
