import { Fixtures } from './tipos';
import { FichaEpidemiologica } from '../../../modules/descargas/ficha-epidemiologica/ficha';

function ficha() {
    // Un valor de cada tipo que formatea ficha-body: texto, booleano, lista de opciones y fecha ISO
    const detalle = {
        type: { name: 'Covid-19' },
        secciones: [
            {
                name: 'Datos personales',
                fields: [{ ocupacion: 'Docente' }, { embarazada: false }, { fechaInicio: '2026-11-25T03:00:00.000Z' }]
            },
            {
                name: 'Antecedentes',
                fields: [{ comorbilidades: [{ nombre: 'Diabetes' }, { nombre: 'Hipertensión arterial' }, { nombre: 'Obesidad' }] }, { vacunado: true }]
            },
            {
                name: 'Clasificación',
                fields: [{
                    clasificacion: 'Caso sospechoso con nexo epidemiológico y síntomas compatibles de más de 48 horas de evolución, '
                        + 'sin internación ni requerimiento de oxígeno al momento de la consulta'
                }]
            }
        ]
    };
    const fichaDef = {
        sections: [
            {
                name: 'Datos personales',
                fields: [{ key: 'ocupacion', label: 'Ocupación' }, { key: 'embarazada', label: 'Embarazada' }, { key: 'fechaInicio', label: 'Fecha de inicio de síntomas' }]
            },
            { name: 'Antecedentes', fields: [{ key: 'comorbilidades', label: 'Comorbilidades' }, { key: 'vacunado', label: 'Vacunación completa' }] },
            { name: 'Clasificación', fields: [{ key: 'clasificacion', label: 'Clasificación final del caso' }] }
        ]
    };
    return new FichaEpidemiologica(detalle, 'LÓPEZ MARÍA', fichaDef);
}

export const FIXTURES: Fixtures = {
    'ficha-epidemiologica': { crear: ficha, opciones: { margin: { top: '2.5cm', bottom: '3.5cm' } } }
};
