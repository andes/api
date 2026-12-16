import { Fixtures } from './tipos';
import { CertificadoEtica } from '../../../modules/descargas/matriculaciones/certificado-etica';

/* Certificado de ética (POST /descargas/certificadoEtica). No consulta Mongo: todo viene en req.body, así que
   alcanza con un req inventado. Las sanciones vencen en 2099 para que el filtro de vigentes no las descarte. */

function req(conSanciones: boolean) {
    return {
        body: {
            profesional: { nombre: 'ANA LAURA', apellido: 'MARTÍNEZ', documento: '27654321' },
            matricula: {
                grado: { titulo: 'Médica', matriculaNumero: '4321', fechaAlta: new Date('2008-03-10') },
                posgrados: [
                    { titulo: 'Especialista en Pediatría', matriculaNumero: '876', fechaAlta: new Date('2013-07-01') },
                    { titulo: 'Especialista en Neonatología y Cuidados Intensivos Neonatales', matriculaNumero: '1203', fechaAlta: new Date('2018-11-20') }
                ]
            },
            sanciones: conSanciones ? [
                { sancion: { id: 's1', nombre: 'Apercibimiento' }, fecha: new Date('2025-02-14'), normaLegal: 'Disp. 123/25', vencimiento: new Date('2099-02-14') },
                { sancion: { id: 's2', nombre: 'Suspensión' }, fecha: new Date('2025-06-01'), normaLegal: null, vencimiento: new Date('2099-06-01') }
            ] : []
        }
    };
}

const opciones = { margin: { top: '3cm' } };

export const FIXTURES: Fixtures = {
    'certificado-etica': { crear: () => new CertificadoEtica(req(false)), opciones },
    'certificado-etica-sanciones': { crear: () => new CertificadoEtica(req(true)), opciones }
};
