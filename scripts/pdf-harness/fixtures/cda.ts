import { Fixtures } from './tipos';
import { InformePDF, getAssetsURL } from '../../../modules/descargas/model/informe.class';
import { InformeCDAHeader } from '../../../modules/descargas/informe-cda/informe-header-cda';
import { InformeCDABody } from '../../../modules/descargas/informe-cda/informe-body-cda';
import { InformeCDAFooter } from '../../../modules/descargas/informe-cda/informe-footer-cda';
import { organizacion, paciente } from './rup';

// InformeCDA.process() busca paciente y organización en Mongo; acá se pasan armados.
class InformeCDAFixture extends InformePDF {
    stylesUrl = [getAssetsURL('templates/rup/informes/sass/main.scss')];

    async process() {
        const datos = {
            fecha: new Date('2026-11-28T11:30:00-03:00'),
            prestacion: { snomed: { term: 'Consulta de clínica médica' } },
            codificacion: {
                code: { $: { code: 'R10.3', displayName: 'Dolor localizado en otras partes inferiores del abdomen' } },
                text: 'Motivo de consulta: dolor abdominal de 48 horas;Examen físico: abdomen blando, depresible, doloroso en fosa ilíaca derecha;'
                    + 'Plan: ecografía abdominal y control en 24 horas'
            }
        };
        const conFinanciador = { ...paciente, financiador: [{ nombre: 'INSTITUTO DE SEGURIDAD SOCIAL DEL NEUQUEN' }] };
        this.header = new InformeCDAHeader({ ...organizacion, _id: 'org1' }, conFinanciador, { nombre: 'LUIS', apellido: 'FERNÁNDEZ' });
        this.body = new InformeCDABody(datos, organizacion, conFinanciador, datos.codificacion);
        this.footer = new InformeCDAFooter({ nombre: 'MARÍA', apellido: 'LÓPEZ' }, organizacion);
        await super.process();
    }
}

// Las rutas de CDA (modules/cda/routes/cda.ts, export HUDS) usan los márgenes por defecto.
export const FIXTURES: Fixtures = {
    'cda': { crear: () => new InformeCDAFixture() }
};
