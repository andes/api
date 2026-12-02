import { Fixtures } from './tipos';
import { FichaEpidemiologica } from '../../../modules/descargas/ficha-epidemiologica/ficha';

function ficha() {
    const detalle = {
        type: { name: 'Covid-19' },
        secciones: [
            { name: 'Datos personales', fields: [{ ocupacion: 'Docente' }, { embarazada: false }] },
            { name: 'Clasificación', fields: [{ clasificacion: 'Caso sospechoso con nexo epidemiológico y síntomas compatibles de más de 48 horas' }] }
        ]
    };
    const fichaDef = {
        sections: [
            { name: 'Datos personales', fields: [{ key: 'ocupacion', label: 'Ocupación' }, { key: 'embarazada', label: 'Embarazada' }] },
            { name: 'Clasificación', fields: [{ key: 'clasificacion', label: 'Clasificación final del caso' }] }
        ]
    };
    return new FichaEpidemiologica(detalle, { nombre: 'MARÍA', apellido: 'LÓPEZ' }, fichaDef);
}

export const FIXTURES: Fixtures = {
    'ficha-epidemiologica': { crear: ficha, opciones: { margin: { top: '2.5cm', bottom: '3.5cm' } } }
};
