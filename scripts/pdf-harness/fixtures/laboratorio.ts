import { Fixtures } from './tipos';
import { Laboratorio } from '../../../modules/descargas/laboratorio/laboratorio';

function laboratorio() {
    const encabezado = {
        data: {
            Efector: 'LABORATORIO CENTRAL HOSPITAL CASTRO RENDON', apellido: 'PÉREZ', nombre: 'JUAN', documento: '30123456',
            fechanacimiento: '1983-05-14', sexo: 'Masculino', laboratorio: 'Laboratorio Central', efectorSolicitante: 'Centro de Salud Belgrano',
            numero: '2026-112233', origen: 'Ambulatorio', fecha: '2026-11-30', prioridad: 'Rutina', solicitante: 'FERNÁNDEZ, LUIS',
            tipoServicio: 'Ambulatorio', tipoMuestra: 'Sangre', practicas: 'Hemograma, Glucemia, Uremia'
        }
    };
    const item = (nombre: string, resultado: string, vr: string) => ({ nombre, resultado, valorReferencia: vr, metodo: 'Automatizado', fechaHoraValida: '30/11/2026 12:10' });
    const firmado = (i, firma: string) => ({ ...i, firma });
    // Valor de referencia con html (viene así de algunos equipos) y otro largo, para ver cortes de línea
    const vrHtml = '<p>Hombres: 13.0 - 17.0</p><ul><li>Mujeres: 12.0 - 16.0</li><li>Embarazadas: &gt; 11.0</li></ul>';
    const detalle = [
        {
            area: 'HEMATOLOGÍA',
            grupos: [{
                grupo: 'HEMOGRAMA',
                items: [
                    { nombre: 'Parámetros', esTitulo: true },
                    firmado(item('Hemoglobina', '14.2 g/dL', vrHtml), 'BIOQ. GARCÍA, LAURA MP 4321'),
                    firmado(item('Leucocitos', '7800 /mm3', '4000 - 10000 (adultos, valores orientativos según edad y sexo)'), 'BIOQ. GARCÍA, LAURA MP 4321'),
                    item('Plaquetas', '250000 /mm3', '150000 - 400000')
                ]
            }]
        },
        {
            area: 'QUÍMICA CLÍNICA',
            grupos: [
                { item: item('Glucemia', '92 mg/dL', '70 - 110'), items: [] },
                { item: { nombre: 'Función renal', esTitulo: true }, items: [item('Uremia', '32 mg/dL', '10 - 50'), item('Creatinina', '0.9 mg/dL', '0.7 - 1.3')] }
            ]
        }
    ];
    return new Laboratorio(encabezado, detalle, [{ genero: 'Masculino' }], { nombre: 'MARÍA', apellido: 'LÓPEZ' }, 'profesional');
}

export const FIXTURES: Fixtures = {
    'laboratorio': { crear: laboratorio, opciones: { margin: { top: '2cm' } } }
};
