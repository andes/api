import { Fixtures } from './tipos';
import { InformePDF, loadImage } from '../../../modules/descargas/model/informe.class';
import { Arancelamiento } from '../../../modules/descargas/arancelamiento/arancelamiento';
import { ArancelamientosHeader } from '../../../modules/descargas/arancelamiento/arancelamiento-header';
import { ArancelamientoBody } from '../../../modules/descargas/arancelamiento/arancelamiento-body';
import { ArancelamientoFooter } from '../../../modules/descargas/arancelamiento/arancelamiento-footer';
import { InformeRupFirma } from '../../../modules/descargas/informe-rup/informe-firma';

/* Arancelamiento (POST /descargas/arancelamiento, provincia neuquen). process() lee el turno, la configuración
   de la organización y la firma del profesional de Mongo: acá se arma el mismo dataBody con datos inventados. */

const HOSPITAL = 'HOSPITAL PROVINCIAL NEUQUEN - DR. EDUARDO CASTRO RENDON'; // tiene logo en img/efectores
const CENTRO = 'CENTRO DE SALUD BARRIO NUEVO - ZONA METRO'; // sin logo: el header muestra el nombre

function turno() {
    return {
        horaInicio: new Date('2026-11-30T10:30:00-03:00'),
        motivoConsulta: 'Control de presión arterial y renovación de medicación habitual',
        tipoPrestacion: { term: 'consulta de medicina general', conceptId: '391000013108' },
        paciente: {
            nombre: 'JUAN CARLOS', apellido: 'PÉREZ GONZÁLEZ', documento: '30123456',
            fechaNacimiento: new Date('1983-05-14'),
            obraSocial: { financiador: 'INSTITUTO DE SEGURIDAD SOCIAL DEL NEUQUEN', codigoFinanciador: '907', numeroAfiliado: '99887766' },
            carpetaEfectores: [{ organizacion: { _id: 'org1' }, nroCarpeta: '12345' }]
        }
    };
}

// InformeRupFirma con el resultado de su process() (que busca profesional, firma y matrículas en Mongo)
class FirmaFixture extends InformeRupFirma {
    async process() {
        this.data = {
            firma: loadImage('templates/matriculaciones/img/firma-supervisor.png'),
            detalle: 'FERNÁNDEZ, LUIS',
            detalle2: 'HOSPITAL PROVINCIAL NEUQUEN ',
            matriculas: 'Médico MP 1234<br>Especialista en Clínica Médica ME 567'
        };
    }
}

function firmaRup(organizacion: string) {
    return new FirmaFixture(null, { nombre: organizacion }).render();
}

class ArancelamientoFixture extends Arancelamiento {
    constructor(private organizacion: string, private conFirmaDigital: boolean) {
        super(null);
    }

    async process() {
        const dataBody = {
            organizacionId: 'org1',
            turno: turno(),
            organizacionNombre: this.organizacion,
            config: {},
            profesional: { nombre: 'LUIS', apellido: 'FERNÁNDEZ' },
            firmaHTML: this.conFirmaDigital ? await firmaRup(this.organizacion) : null,
            resultadoFA: { recuperoFinanciero: { codigo: '42.01.01' } }
        };
        this.header = new ArancelamientosHeader({ organizacion: { nombre: this.organizacion } });
        this.body = new ArancelamientoBody(dataBody);
        this.footer = new ArancelamientoFooter();
        await InformePDF.prototype.process.call(this);
    }
}

const opciones = { margin: { top: '3cm' } };

export const FIXTURES: Fixtures = {
    'arancelamiento': { crear: () => new ArancelamientoFixture(HOSPITAL, true), opciones },
    'arancelamiento-sin-firma': { crear: () => new ArancelamientoFixture(CENTRO, false), opciones }
};
