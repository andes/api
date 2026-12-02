import { Fixtures } from './tipos';
import { InformePDF, getAssetsURL } from '../../../modules/descargas/model/informe.class';
import { RecetasHeader } from '../../../modules/descargas/recetas/recetas-header';
import { RecetasBody } from '../../../modules/descargas/recetas/recetas-body';
import { InformeRupFooter } from '../../../modules/descargas/informe-rup/informe-footer';
import { generateBarcodeSVG } from '../../../modules/descargas/model/barcode';
import { organizacion, paciente, prestacionRup } from './rup';

// RecetasBody.process() busca recetas, firma y matrículas del profesional en Mongo; acá se arman los datos
// que recibe el template, con las mismas variantes que produce ese process().
class RecetasBodyFixture extends RecetasBody {
    async process() {
        const base = {
            fechaEmision: '30/11/2026', fechaVencimiento: '30/12/2026', estadoReceta: 'Vigente', presentacion: 'comprimido',
            obraSocial: 'INSTITUTO DE SEGURIDAD SOCIAL DEL NEUQUEN', numeroAfiliado: '99887766',
            detalle: 'FERNÁNDEZ, LUIS', detalle2: 'HOSPITAL PROVINCIAL NEUQUEN', matriculas: 'Médico MP 1234<br>Especialista en clínica médica ME 567',
            mostrarFirma: true, firma: null
        };
        this.data = {
            recetas: [
                {
                    ...base, idReceta: 'RX-2026-000123', barcodeSVG: generateBarcodeSVG('RX-2026-000123', 'code128'),
                    nombre: 'IBUPROFENO 400 mg comprimidos recubiertos', cantidad: '1 envase(s) de 20 comprimido(s)',
                    dosisDiaria: '1 comprimido cada 8 horas durante 5 día(s)', diagnostico: 'Dolor abdominal',
                    notaMedica: 'Tomar después de las comidas. Suspender si aparece dolor de estómago.'
                },
                {
                    ...base, idReceta: 'RX-2026-000124', barcodeSVG: generateBarcodeSVG('RX-2026-000124', 'code128'),
                    nombre: 'ENALAPRIL 10 mg comprimidos', cantidad: '2 envase(s) de 30 comprimido(s)',
                    dosisDiaria: '1 comprimido cada 12 horas', diagnostico: 'Hipertensión arterial',
                    tratamientoProlongado: true, ordenTratamiento: 2, totalTratamiento: 6, notaMedica: null
                }
            ]
        };
    }
}

class RecetasFixture extends InformePDF {
    stylesUrl = [getAssetsURL('templates/rup/informes/sass/main.scss')];

    async process() {
        const prestacion = prestacionRup(true);
        this.header = new RecetasHeader(prestacion, paciente, organizacion, null);
        this.body = new RecetasBodyFixture(prestacion, paciente, organizacion, [], null);
        this.footer = new class extends InformeRupFooter {
            async getDatosValidacion() {
                return { usuario: 'FERNÁNDEZ LUIS', matriculas: 'MP 1234', fecha: '30/11/2026 10:40' };
            }
        }(prestacion, paciente, organizacion, { usuario: { nombre: 'MARÍA', apellido: 'LÓPEZ' } });
        await super.process();
    }
}

// Márgenes: los de las rutas de recetas en modules/descargas/routes/descargas.ts.
export const FIXTURES: Fixtures = {
    'recetas': { crear: () => new RecetasFixture(), opciones: { margin: { top: '5cm' } } }
};
