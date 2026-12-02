import { Fixtures } from './tipos';
import { Laboratorio } from '../../../modules/descargas/laboratorio/laboratorio';

function laboratorio() {
    const encabezado = {
        data: {
            Efector: 'LABORATORIO CENTRAL HOSPITAL CASTRO RENDON', apellido: 'PÉREZ', nombre: 'JUAN', documento: '30123456',
            fechanacimiento: '14/05/1983', sexo: 'Masculino', laboratorio: 'Laboratorio Central', efectorSolicitante: 'Centro de Salud Belgrano',
            numero: '2026-112233', origen: 'Ambulatorio', fecha: '30/11/2026', prioridad: 'Rutina', solicitante: 'FERNÁNDEZ, LUIS',
            tipoServicio: 'Ambulatorio', tipoMuestra: 'Sangre', practicas: 'Hemograma, Glucemia, Uremia'
        }
    };
    const item = (nombre: string, resultado: string, vr: string) => ({ nombre, resultado, valorReferencia: vr, metodo: 'Automatizado', fechaHoraValida: '30/11/2026 12:10' });
    const detalle = [
        {
            area: 'HEMATOLOGÍA',
            grupos: [{
                grupo: 'HEMOGRAMA',
                items: [
                    { nombre: 'Parámetros', esTitulo: true },
                    item('Hemoglobina', '14.2 g/dL', '13.0 - 17.0'),
                    item('Leucocitos', '7800 /mm3', '4000 - 10000 (adultos, valores orientativos según edad y sexo)')
                ]
            }]
        },
        { area: 'QUÍMICA CLÍNICA', grupos: [{ item: item('Glucemia', '92 mg/dL', '70 - 110'), items: [] }] }
    ];
    return new Laboratorio(encabezado, detalle, [{ genero: 'Masculino' }], { nombre: 'MARÍA', apellido: 'LÓPEZ' }, 'profesional');
}

export const FIXTURES: Fixtures = {
    'laboratorio': { crear: laboratorio, opciones: { margin: { top: '2cm' } } }
};
