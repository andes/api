import { Fixtures } from './tipos';
import { InformePDF, loadImage } from '../../../modules/descargas/model/informe.class';
import { Derivacion } from '../../../modules/descargas/com/derivacion';
import { DerivacionBody } from '../../../modules/descargas/com/derivacion-body';
import { DerivacionHeader } from '../../../modules/descargas/com/derivacion-header';
import { DerivacionFirma } from '../../../modules/descargas/com/derivacion-firma';

/* Comprobante de derivación del COM con datos inventados. Se usan los componentes reales y solo se
   reemplazan las consultas a Mongo (derivación, organización y profesional que firma). */

const usuario = (nombreCompleto: string, organizacion: string) => ({ nombreCompleto, documento: '20111222', organizacion: { nombre: organizacion } });

function derivacionFinalizada() {
    const medica = usuario('MARTÍNEZ, ANA', 'CENTRO OPERATIVO MÉDICO');
    return {
        estado: 'finalizada',
        createdAt: new Date('2026-11-29T08:00:00-03:00'),
        createdBy: medica,
        paciente: {
            nombre: 'JUAN CARLOS', apellido: 'PÉREZ GONZÁLEZ', documento: '30123456', sexo: 'masculino',
            fechaNacimiento: new Date('1983-05-14'), obraSocial: { financiador: 'INSTITUTO DE SEGURIDAD SOCIAL DEL NEUQUEN' }
        },
        organizacionOrigen: { nombre: 'HOSPITAL ZAPALA' },
        organizacionDestino: { nombre: 'HOSPITAL PROVINCIAL NEUQUEN - DR. EDUARDO CASTRO RENDON' },
        motivoDerivacion: 'Requiere evaluación por cirugía general y estudios por imágenes de mayor complejidad',
        diagnosticoActual: 'Abdomen agudo en estudio',
        estadoClinico: 'Estable, normotenso, afebril',
        condicion: 'Lúcido, colaborador',
        necesidad: 'Cama de internación general',
        dispositivo: { nombre: 'Cánula nasal', descripcion: 'bajo flujo, 2 l/min', createdAt: new Date('2026-11-29T08:30:00-03:00') },
        tipoTraslado: { nombre: 'Ambulancia de baja complejidad' },
        fechaTraslado: new Date('2026-11-29T11:00:00-03:00'),
        organizacionTraslado: { nombre: 'SIEN ZAPALA' },
        detalle: 'Paciente de 43 años con dolor abdominal de 48 horas de evolución, sin respuesta a analgesia.',
        historial: [
            { estado: 'solicitada', createdAt: new Date('2026-11-29T08:00:00-03:00'), createdBy: usuario('GÓMEZ, PABLO', 'HOSPITAL ZAPALA'), observacion: 'Se solicita derivación' },
            { estado: 'habilitada', createdAt: new Date('2026-11-29T09:10:00-03:00'), createdBy: medica, prioridad: 'alta', observacion: 'Se habilita derivación con prioridad alta' },
            { createdAt: new Date('2026-11-29T09:40:00-03:00'), createdBy: medica, dispositivo: { nombre: 'Cánula nasal', descripcion: 'bajo flujo' } },
            { estado: 'aceptada', createdAt: new Date('2026-11-29T10:05:00-03:00'), createdBy: usuario('LÓPEZ, MARÍA', 'HOSPITAL PROVINCIAL NEUQUEN'), organizacionDestino: { nombre: 'HOSPITAL PROVINCIAL NEUQUEN - DR. EDUARDO CASTRO RENDON' }, unidadDestino: { term: 'servicio de cirugía general' } },
            { estado: 'finalizada', createdAt: new Date('2026-11-29T13:20:00-03:00'), createdBy: { ...medica, nombreCompleto: 'FERNÁNDEZ, LUIS' }, observacion: 'Paciente arriba a destino' }
        ]
    };
}

class FirmaFixture extends DerivacionFirma {
    protected async buscarProfesional() {
        return { id: 'prof1', nombre: 'LUIS', apellido: 'FERNÁNDEZ' };
    }
    protected async getFirma() {
        return loadImage('templates/rup/informes/img/firmas/firma-1.png');
    }
    protected async getMatriculas() {
        return ['Médico MP 1234', 'Especialista en Cirugía General ME 567'].join('<br>');
    }
}

class DerivacionBodyFixture extends DerivacionBody {
    protected async buscarDerivacion() {
        return derivacionFinalizada() as any;
    }
    protected async buscarOrganizacion() {
        return { nombre: 'CENTRO OPERATIVO MÉDICO', esCOM: true } as any;
    }
    protected crearFirma(derivacion) {
        return new FirmaFixture(derivacion);
    }
}

// Igual que Derivacion.process() (el body sale del request y del usuario logueado), con el body de prueba.
class DerivacionFixture extends Derivacion {
    async process() {
        this.header = new DerivacionHeader();
        this.body = new DerivacionBodyFixture({ derivacionId: 'der1', historial: true, organizacionId: 'org1' });
        await InformePDF.prototype.process.call(this);
    }
}

export const FIXTURES: Fixtures = {
    'com-derivacion': { crear: () => new DerivacionFixture(null), opciones: { margin: { top: '3cm', bottom: '1.5cm' } } }
};
