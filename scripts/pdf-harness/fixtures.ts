import { InformePDF, InformePdfOptions, getAssetsURL } from '../../modules/descargas/model/informe.class';
import { Laboratorio } from '../../modules/descargas/laboratorio/laboratorio';
import { FichaEpidemiologica } from '../../modules/descargas/ficha-epidemiologica/ficha';
import { InformeRupHeader } from '../../modules/descargas/informe-rup/informe-header';
import { InformeRupBody } from '../../modules/descargas/informe-rup/informe-body';
import { InformeRupFooter } from '../../modules/descargas/informe-rup/informe-footer';
import { ObservacionesComponent } from '../../modules/descargas/informe-rup/elementos-rup/observaciones.component';

/**
 * Datos de prueba para renderizar informes sin base de datos. Cada fixture arma el informe con sus
 * componentes reales; solo se reemplazan los pasos de process() que consultan Mongo.
 */

const OBSERVACION_LARGA = 'Paciente refiere dolor abdominal de 48 horas de evolución, localizado en fosa ilíaca derecha, '
    + 'sin fiebre. Se indica analítica completa, ecografía abdominal y control en 24 horas. '
    + 'Se explican signos de alarma al paciente y a su familiar acompañante.';

const organizacion = {
    nombre: 'HOSPITAL PROVINCIAL NEUQUEN - DR. EDUARDO CASTRO RENDON',
    direccion: { valor: 'Buenos Aires 450', ubicacion: { localidad: { nombre: 'Neuquén' } } },
    configuraciones: {}
};

const paciente = {
    nombre: 'JUAN CARLOS', apellido: 'PÉREZ GONZÁLEZ', genero: 'masculino', documento: '30123456',
    fechaNacimiento: new Date('1983-05-14'),
    carpetaEfectores: [{ organizacion: { _id: 'org1' }, nroCarpeta: '12345' }]
};

function prestacionRup(validada: boolean) {
    return {
        inicio: 'top',
        paciente: { obraSocial: { financiador: 'INSTITUTO DE SEGURIDAD SOCIAL DEL NEUQUEN', numeroAfiliado: '99887766' } },
        solicitud: {
            fecha: new Date('2026-11-30T09:15:00-03:00'),
            tipoPrestacion: { term: 'consulta de medicina general' },
            organizacionOrigen: { nombre: 'CENTRO DE SALUD BELGRANO' },
            profesionalOrigen: { nombre: 'ANA', apellido: 'MARTÍNEZ' },
            profesional: { nombre: 'LUIS', apellido: 'FERNÁNDEZ' }
        },
        ejecucion: { fecha: new Date('2026-11-30T10:00:00-03:00'), organizacion: { id: 'org1' } },
        estados: [{ tipo: validada ? 'validada' : 'ejecucion', createdAt: new Date('2026-11-30T10:40:00-03:00') }]
    };
}

class RupBodyFixture extends InformeRupBody {
    async process() {
        const obs = (term: string, valor: string) => {
            const c = new ObservacionesComponent(null, { concepto: { term }, valor }, {}, 0);
            return c.render();
        };
        const molecula = `
            <div class="nivel-1"><p>Signos vitales:</p></div>
            <div class="molecula-base subregistro">
                <div class="nivel-1"><p>Tensión arterial: <br><small class="subregistro">120/80 mmHg</small></p></div>
                <div class="nivel-1"><p>Frecuencia cardíaca: <br><small class="subregistro">78 lpm</small></p></div>
            </div>`;
        this.data = {
            titulo: 'Consulta de medicina general',
            fechaEjecucion: '30/11/2026 10:00',
            fechaValidacion: '30/11/2026 10:40',
            fechaPrestacion: '30/11/2026 10:00',
            esValidada: true,
            registros: [
                await obs('Motivo de consulta', 'Dolor abdominal'),
                molecula,
                await obs('Evolución', OBSERVACION_LARGA),
                await obs('Plan', OBSERVACION_LARGA + ' ' + OBSERVACION_LARGA)
            ],
            firmaHTML: null
        };
    }
}

class RupFooterFixture extends InformeRupFooter {
    async getDatosValidacion() {
        return { usuario: 'FERNÁNDEZ LUIS', matriculas: 'MP 1234', fecha: '30/11/2026 10:40' };
    }
}

class InformeRupFixture extends InformePDF {
    stylesUrl = [getAssetsURL('templates/rup/informes/sass/main.scss')];

    constructor(private validada: boolean) {
        super();
    }

    async process() {
        const prestacion = prestacionRup(this.validada);
        this.header = new InformeRupHeader(prestacion, paciente, organizacion, null);
        this.body = new RupBodyFixture(prestacion, paciente, organizacion, null);
        this.footer = new RupFooterFixture(prestacion, paciente, organizacion, { usuario: { nombre: 'MARÍA', apellido: 'LÓPEZ' } });
        await super.process();
    }
}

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

/** `opciones` replica lo que pasa la ruta real (modules/descargas/routes/descargas.ts). */
export const FIXTURES: Record<string, { crear: () => InformePDF; opciones?: InformePdfOptions }> = {
    'rup-validada': { crear: () => new InformeRupFixture(true) },
    'rup-no-validada': { crear: () => new InformeRupFixture(false) },
    'laboratorio': { crear: laboratorio, opciones: { margin: { top: '2cm' } } },
    'ficha-epidemiologica': { crear: ficha, opciones: { margin: { top: '2.5cm', bottom: '3.5cm' } } }
};
