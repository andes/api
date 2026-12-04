import { Fixtures } from './tipos';
import { InformeTurnos } from '../../../modules/descargas/informe-turnos/informe-turnos';

/* Listado de turnos de matriculación con datos ficticios. El informe no consulta Mongo: alcanza con un req falso. */

function req() {
    const profesionales = [
        ['PÉREZ GONZÁLEZ', 'JUAN CARLOS'], ['LÓPEZ', 'MARÍA'], ['FERNÁNDEZ DE LA TORRE', 'ANA BELÉN'], ['MARTÍNEZ', 'LUIS'],
        ['GÓMEZ', 'SOFÍA VALENTINA'], ['RODRÍGUEZ SAAVEDRA', 'PEDRO'], ['SÁNCHEZ', 'LUCÍA'], ['DÍAZ', 'MARTÍN ALEJANDRO']
    ];
    const turnos = [];
    for (let i = 0; i < 60; i++) {
        const [apellido, nombre] = profesionales[i % profesionales.length];
        turnos.push({
            profesional: { apellido, nombre, documento: String(28000000 + i * 1234) },
            fecha: new Date(new Date('2026-11-30T08:00:00-03:00').getTime() + i * 15 * 60000),
            tipo: i % 3 ? 'matriculacion' : 'renovacion'
        });
    }
    return { body: { fecha: new Date('2026-11-30T08:00:00-03:00'), turnos } };
}

// Mismas opciones que la ruta /listadoTurnos en modules/descargas/routes/descargas.ts
export const FIXTURES: Fixtures = {
    'informe-turnos': { crear: () => new InformeTurnos(req()), opciones: { margin: { top: '3cm', bottom: '1.5cm' } } }
};
