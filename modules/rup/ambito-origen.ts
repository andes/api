export const AMBITOS_ORIGEN = ['ambulatorio', 'internacion', 'guardia'];

export function ambitoOrigenValido(ambitoOrigen: any): boolean {
    return typeof ambitoOrigen === 'string' && AMBITOS_ORIGEN.indexOf(ambitoOrigen) !== -1;
}

/**
 * Condición de búsqueda de prestaciones por ámbito de origen.
 * Con `incluirConTurno`, también trae las prestaciones asociadas a un turno, sea cual sea su ámbito:
 * el punto de inicio pide 'ambulatorio', pero un turno iniciado con ámbito internación o guardia
 * no puede desaparecer del listado (ver docs/adr-ambito-origen-en-turnos-y-prestaciones.md).
 */
export function filtroAmbitoOrigen(ambitoOrigen: string, incluirConTurno = false) {
    if (incluirConTurno) {
        return {
            $or: [
                { 'solicitud.ambitoOrigen': ambitoOrigen },
                { 'solicitud.turno': { $ne: null } }
            ]
        };
    }
    return { 'solicitud.ambitoOrigen': ambitoOrigen };
}
