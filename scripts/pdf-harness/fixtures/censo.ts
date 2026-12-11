import { Fixtures } from './tipos';
import { InformeCenso } from '../../../modules/descargas/informe-censo/informe-censo';

const organizacion = { id: 'org1', nombre: 'HOSPITAL PROVINCIAL NEUQUEN - DR. EDUARDO CASTRO RENDON' };
const unidad = { term: 'servicio de clínica médica' };

const NOMBRES = ['PÉREZ GONZÁLEZ', 'MARTÍNEZ', 'LÓPEZ', 'FERNÁNDEZ', 'RODRÍGUEZ SOSA', 'GÓMEZ', 'DÍAZ', 'ROMERO'];

function censoDiario() {
    const listadoCenso = NOMBRES.map((apellido, i) => ({
        datos: {
            paciente: { apellido, nombre: 'JUAN CARLOS', documento: String(30100000 + i) },
            cama: { nombre: `Cama ${101 + i}`, sectores: [{ nombre: 'Edificio A' }, { nombre: 'Piso 2 - Sala de internación general' }] }
        },
        ingreso: i % 3 === 0 ? 'Ingreso' : null,
        paseDe: i % 4 === 1 ? 'Unidad de terapia intensiva' : null,
        egreso: i === 5 ? 'Alta médica' : null,
        paseA: i === 6 ? 'Cirugía general' : null,
        fechaIngreso: new Date(2026, 10, 20 + (i % 9), 8 + i, 15),
        diasEstada: 3 + i
    }));
    const resumenCenso = {
        existencia0: 22, ingresos: 3, pasesDe: 2, egresosAlta: 1, egresosDefuncion: 0, pasesA: 1,
        existencia24: 25, ingresoEgresoDia: 0, pacientesDia: 24, diasEstada: 61, disponibles24: 5
    };
    return new InformeCenso('diario', { body: { organizacion, unidad, fecha: new Date(2026, 11, 1), listadoCenso, resumenCenso } });
}

function censoMensual() {
    const fila = (d: number) => ({
        fecha: new Date(2026, 10, d),
        censo: {
            existencia0: 20 + (d % 5), ingresos: d % 4, pasesDe: d % 2, egresosAlta: d % 3, egresosDefuncion: d === 12 ? 1 : 0,
            pasesA: d % 2, existencia24: 21 + (d % 5), ingresoEgresoDia: d % 2, pacientesDia: 21 + (d % 4), disponibles24: 4, diasEstada: 40 + d
        }
    });
    const listadoCenso = Array.from({ length: 30 }, (_, i) => fila(i + 1));
    const resumenCenso = {
        existencia0: 640, ingresos: 45, pasesDe: 15, egresosAlta: 30, egresosDefuncion: 1, pasesA: 15,
        existencia24: 655, ingresoEgresoDia: 15, pacientesDia: 690, disponibles24: 120, diasEstada: 1665
    };
    const datosCenso = { diasF: 30, promDis: 4, pacDia: 23, mortHosp: '2,2 %', promPer: '7,1', giroCama: '1,6', promDiasEstada: '7,4' };
    return new InformeCenso('mensual', {
        body: { organizacion, unidad, fechaDesde: new Date(2026, 10, 1), fechaHasta: new Date(2026, 10, 30), listadoCenso, resumenCenso, datosCenso }
    });
}

// Márgenes: los de las rutas /censo y /censoMensual en modules/descargas/routes/descargas.ts.
export const FIXTURES: Fixtures = {
    'censo-diario': { crear: censoDiario, opciones: { margin: { top: '4.3cm', bottom: '1.5cm' } } },
    'censo-mensual': { crear: censoMensual, opciones: { margin: { top: '4.3cm', bottom: '1.5cm' }, landscape: true } }
};
