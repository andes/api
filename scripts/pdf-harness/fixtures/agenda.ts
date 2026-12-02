import { InformePDF, getAssetsURL } from '../../../modules/descargas/model/informe.class';
import { Fixtures } from './tipos';
import { AgendaHeader } from '../../../modules/descargas/agenda/agenda-header';
import { AgendaBody } from '../../../modules/descargas/agenda/agenda-body';

/* Agenda con datos ficticios: reemplaza solo getAgendaById() del process() real (modules/descargas/agenda/agenda.ts). */

const ORG = { _id: 'org1', nombre: 'HOSPITAL PROVINCIAL NEUQUEN - DR. EDUARDO CASTRO RENDON' };

function paciente(i: number, extra: any = {}) {
    const apellidos = ['PÉREZ GONZÁLEZ', 'LÓPEZ', 'FERNÁNDEZ DE LA TORRE', 'MARTÍNEZ', 'GÓMEZ', 'RODRÍGUEZ SAAVEDRA'];
    const nombres = ['JUAN CARLOS', 'MARÍA', 'ANA BELÉN', 'LUIS', 'SOFÍA VALENTINA', 'PEDRO'];
    const financiadores = ['INSTITUTO DE SEGURIDAD SOCIAL DEL NEUQUEN', 'OSDE', '', 'PROGRAMA SUMAR', 'OBRA SOCIAL DE LOS EMPLEADOS DE COMERCIO Y ACTIVIDADES CIVILES', 'PAMI'];
    return {
        id: `p${i}`,
        documento: String(30000000 + i * 1111),
        nombre: nombres[i % nombres.length],
        apellido: apellidos[i % apellidos.length],
        sexo: i % 2 ? 'femenino' : 'masculino',
        fechaNacimiento: new Date(1950 + i * 7, i % 12, 10 + i),
        obraSocial: { financiador: financiadores[i % financiadores.length] },
        carpetaEfectores: [{ organizacion: { _id: 'org1' }, nroCarpeta: String(1000 + i) }],
        ...extra
    };
}

function turnos(desde: string, cantidad: number, offset: number) {
    const lista = [];
    const inicio = new Date(desde);
    for (let i = 0; i < cantidad; i++) {
        const hora = new Date(inicio.getTime() + i * 20 * 60000);
        const n = offset + i;
        const t: any = { horaInicio: hora, estado: 'asignado', tipoTurno: n % 4 === 1 ? 'profesional' : 'programado' };
        if (n % 5 === 3) {
            t.estado = 'disponible';  // turno libre: sin paciente
        } else {
            t.paciente = paciente(n, n % 7 === 4 ? { alias: 'SOFI' } : {});
        }
        if (n % 9 === 2) {
            t.estado = 'suspendido';
        }
        if (n === 6) {
            t.estado = 'turnoDoble';
        }
        lista.push(t);
    }
    return lista;
}

function agendaFicticia() {
    return {
        horaInicio: new Date('2026-11-30T08:00:00-03:00'),
        horaFin: new Date('2026-11-30T14:00:00-03:00'),
        tipoPrestaciones: [{ nombre: 'consulta de medicina general' }, { nombre: 'control de salud' }],
        profesionales: [{ nombre: 'LUIS', apellido: 'FERNÁNDEZ' }, { nombre: 'ANA', apellido: 'MARTÍNEZ' }],
        organizacion: ORG,
        bloques: [
            {
                horaInicio: new Date('2026-11-30T08:00:00-03:00'), horaFin: new Date('2026-11-30T11:00:00-03:00'),
                descripcion: 'Atención por demanda espontánea',
                turnos: turnos('2026-11-30T08:00:00-03:00', 9, 0)
            },
            {
                horaInicio: new Date('2026-11-30T11:00:00-03:00'), horaFin: new Date('2026-11-30T14:00:00-03:00'),
                turnos: turnos('2026-11-30T11:00:00-03:00', 9, 9)
            }
        ],
        sobreturnos: [
            { horaInicio: new Date('2026-11-30T09:10:00-03:00'), estado: 'asignado', paciente: paciente(20) },
            { horaInicio: new Date('2026-11-30T12:40:00-03:00'), estado: 'suspendido', paciente: paciente(21) }
        ]
    };
}

class AgendaFixture extends InformePDF {
    stylesUrl = [getAssetsURL('templates/agenda/agenda.scss')];

    async process() {
        const a = agendaFicticia();
        const dataBody = {
            horaInicio: a.horaInicio, horaFin: a.horaFin, prestaciones: a.tipoPrestaciones, profesionales: a.profesionales,
            bloques: a.bloques, organizacion: a.organizacion, sobreturnos: a.sobreturnos
        };
        this.header = new AgendaHeader();
        this.body = new AgendaBody({ dataBody });
        await super.process();
    }
}

// Mismas opciones que la ruta /agenda/:id en modules/descargas/routes/descargas.ts
export const FIXTURES: Fixtures = {
    'agenda': { crear: () => new AgendaFixture(), opciones: { margin: { top: '2.5cm', bottom: '1.5cm' }, landscape: true } }
};
