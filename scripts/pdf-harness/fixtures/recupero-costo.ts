import { Fixtures } from './tipos';
import { InformePDF } from '../../../modules/descargas/model/informe.class';
import { RecuperoCosto } from '../../../modules/descargas/recupero-costo/recupero-costo';
import { RecuperoCostoHeader } from '../../../modules/descargas/recupero-costo/recupero-costo-header';
import { RecuperoCostoBody } from '../../../modules/descargas/recupero-costo/recupero-costo-body';

/* Recupero de costo / Anexo 2 (POST /descargas/anexo-dos y /arancelamiento fuera de neuquen). process() lee
   turno, organización y paciente de Mongo: acá se arma el mismo dato con valores inventados. */

class RecuperoCostoFixture extends RecuperoCosto {
    constructor() {
        super(null);
    }

    async process() {
        const turno = {
            horaInicio: new Date('2026-11-30T10:30:00-03:00'),
            tipoPrestacion: { term: 'consulta de medicina general' },
            paciente: {
                nombre: 'MARÍA JOSÉ', apellido: 'RODRÍGUEZ', documento: '28456789', sexo: 'femenino',
                fechaNacimiento: new Date('1980-08-22'), fechaFallecimiento: null,
                obraSocial: { nombre: 'OBRA SOCIAL DEL PERSONAL DE LA CONSTRUCCION', codigoPuco: '126205' }
            }
        };
        const organizacion = { nombre: 'HOSPITAL DR. GUILLERMO RAWSON', codigo: { sisa: '10700012345678' } };
        this.header = new RecuperoCostoHeader();
        this.body = new RecuperoCostoBody({ turno, organizacion });
        await InformePDF.prototype.process.call(this);
    }
}

export const FIXTURES: Fixtures = {
    'recupero-costo': { crear: () => new RecuperoCostoFixture(), opciones: { margin: { top: '3cm' } } }
};
