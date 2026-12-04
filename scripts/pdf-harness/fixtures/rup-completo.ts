import * as sharp from 'sharp';
import * as mime from 'mime-types';
import { Readable } from 'stream';
import { InformePDF, getAssetsURL } from '../../../modules/descargas/model/informe.class';
import { Fixtures } from './tipos';
import { InformeRupHeader } from '../../../modules/descargas/informe-rup/informe-header';
import { InformeRupBody } from '../../../modules/descargas/informe-rup/informe-body';
import { InformeRupFooter } from '../../../modules/descargas/informe-rup/informe-footer';
import { InformeRupFirma } from '../../../modules/descargas/informe-rup/informe-firma';
import { ElementosRUPHTML } from '../../../modules/descargas/informe-rup/elementos-rup';
import { AdjuntarDocumentoComponent } from '../../../modules/descargas/informe-rup/elementos-rup/adjuntar-documento.component';
import { RecetaMedicaComponent } from '../../../modules/descargas/informe-rup/elementos-rup/receta-medica.component';
import { Receta } from '../../../modules/recetas/receta-schema';
import { streamToJpegDataUri } from '../../../utils/pdf/puppeteer';

/**
 * Informe RUP de estrés: el cuerpo pasa por el dispatcher real (registroToHTML → ElementosRUPHTML) con un registro
 * por cada componente, moléculas y secciones anidadas, HTML pegado del editor, adjuntos, una observación de varias
 * páginas, nombre de efector largo, internación con cama y prestación sin validar (marca de agua).
 * Solo se reemplaza lo que consulta Mongo/GridFS: adjuntos (getArchivoAdjunto), Receta.find y la firma/matrículas.
 */

// ---------------------------------------------------------------- imágenes generadas (sin archivos ni DB)

function svgImagen(ancho: number, alto: number, rotulo: string, color: string) {
    return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}">
        <rect width="100%" height="100%" fill="${color}"/>
        <rect x="20" y="20" width="${ancho - 40}" height="${alto - 40}" fill="none" stroke="#000" stroke-width="12"/>
        <line x1="0" y1="0" x2="${ancho}" y2="${alto}" stroke="#333" stroke-width="6"/>
        <line x1="${ancho}" y1="0" x2="0" y2="${alto}" stroke="#333" stroke-width="6"/>
        <text x="50%" y="50%" font-size="${Math.round(Math.min(ancho, alto) / 8)}" text-anchor="middle"
              font-family="sans-serif" fill="#000">${rotulo} ${ancho}x${alto}</text>
    </svg>`);
}

const ADJUNTOS: Record<string, { ancho: number; alto: number; color: string }> = {
    'adj-vertical': { ancho: 1200, alto: 1800, color: '#cde' },
    'adj-horizontal': { ancho: 2400, alto: 1200, color: '#edc' },
    'adj-angosta': { ancho: 500, alto: 2500, color: '#dec' },
    'adj-chica': { ancho: 300, alto: 200, color: '#ecd' }
};

async function pngDataUri(svg: Buffer) {
    const png = await sharp(svg).png().toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
}

function odontogramaSvg() {
    const dientes = Array.from({ length: 16 }, (_, i) => {
        const x = 30 + i * 70;
        return `<rect x="${x}" y="40" width="55" height="55" fill="#fff" stroke="#000" stroke-width="2"/>
                <rect x="${x}" y="160" width="55" height="55" fill="${i % 5 === 0 ? '#e33' : '#fff'}" stroke="#000" stroke-width="2"/>
                <text x="${x + 27}" y="30" font-size="16" text-anchor="middle" font-family="sans-serif">${18 - (i % 8)}</text>`;
    }).join('');
    return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="260">
        <rect width="100%" height="100%" fill="#fafafa"/>${dientes}</svg>`);
}

// ---------------------------------------------------------------- registros

let ultimoId = 0;

function reg(componente: string, term: string, valor: unknown, hijos: any[] = [], extra: Record<string, unknown> = {}) {
    ultimoId++;
    return {
        id: `reg${ultimoId}`,
        concepto: { term, conceptId: String(100000 + ultimoId) },
        elementoRUPObject: { componente, params: {} },
        valor,
        registros: hijos,
        ...extra
    };
}

function conParams(registro: any, params: Record<string, unknown>) {
    registro.elementoRUPObject.params = params;
    return registro;
}

const PARRAFO = 'Paciente de 43 años que consulta por dolor abdominal de 48 horas de evolución, localizado inicialmente en '
    + 'epigastrio y luego migrado a fosa ilíaca derecha, acompañado de náuseas sin vómitos, hiporexia y registros febriles '
    + 'no constatados. Niega diarrea, disuria o sangrado. Antecedentes de hipertensión arterial en tratamiento con enalapril '
    + '10 mg/día y dislipemia. Al examen físico abdomen blando, depresible, doloroso a la palpación profunda en fosa ilíaca '
    + 'derecha, Blumberg positivo, Rovsing negativo, ruidos hidroaéreos conservados.';

function observacionLarga(parrafos: number) {
    return Array.from({ length: parrafos }, (_, i) => `<p>${i + 1}. ${PARRAFO}</p>`).join('');
}

const HTML_PEGADO = `
    <p>Texto pegado desde <b>Word</b> con <span style="font-size:14px;font-family:Times New Roman,Times,serif">tamaño 14px y
    fuente Times</span> y otro <span style="font-size:22px;font-family:Georgia">en 22px Georgia</span>.</p>
    <p><font face="Courier New" size="5">Etiqueta font size=5 Courier</font></p>
    <div style="font-size:18px">div con font-size 18px <p>p anidado dentro del div <span style="font-size:11px">span 11px</span></p></div>
    <ul>
        <li>Ítem uno con <b>negrita</b></li>
        <li><span style="font-size:16px;font-family:Times">Ítem dos en Times 16px</span>
            <ul><li>Sub-ítem anidado</li><li>Otro sub-ítem con <i>itálica</i></li></ul>
        </li>
    </ul>
    <ol><li>Ordenado uno</li><li>Ordenado dos</li></ol>
    <h2>Un h2 pegado</h2>
    <table border="1" style="width:900px;font-size:13px;font-family:Times">
        <thead><tr><th>Fecha</th><th>Hemoglobina</th><th>Leucocitos</th><th>Plaquetas</th><th>Creatinina</th><th>Urea</th><th>Observaciones del laboratorio</th></tr></thead>
        <tbody>
            <tr><td>01/11/2026</td><td>12.3 g/dl</td><td>11500/mm3</td><td>250000/mm3</td><td>0.9 mg/dl</td><td>32 mg/dl</td><td>Muestra levemente hemolizada, se sugiere repetir en 48 horas</td></tr>
            <tr><td>15/11/2026</td><td>11.8 g/dl</td><td>9800/mm3</td><td>231000/mm3</td><td>1.1 mg/dl</td><td>40 mg/dl</td><td>Sin observaciones</td></tr>
        </tbody>
    </table>
    <p>Texto con una URL muy larga sin espacios: https://andes.gob.ar/rup/prestaciones/5f9a8b7c6d5e4f3a2b1c0d9e/registros/abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnop</p>`;

function snomed(term: string) {
    return { term, conceptId: '123', fsn: `${term} (hallazgo)`, semanticTag: 'hallazgo' };
}

function vacio(term: string) {
    return reg('ObservacionesComponent', term, null);
}

function registrosPrestacion(odontograma: string) {
    const dientes = (cuadrante: number) => [
        { concepto: { term: `${cuadrante}1` }, cara: 'oclusal', cuadrante },
        { concepto: { term: `${cuadrante}6` }, cara: 'mesial', cuadrante },
        { concepto: { term: `${cuadrante}8` }, cara: null, cuadrante }
    ];

    return [
        // ---- texto
        reg('ObservacionesComponent', 'Motivo de consulta', 'Dolor abdominal'),
        reg('ObservacionesComponent', 'Diagnóstico presuntivo', 'Apendicitis aguda', [], { esDiagnosticoPrincipal: true }),
        reg('HistorialComponent', 'Evolución médica (HTML pegado)', HTML_PEGADO),
        reg('EvolucionProblemaDefaultComponent', 'Hipertensión arterial', {
            evolucion: '<p>Controlada con enalapril. <span style="font-size:15px;font-family:Times">Pegado en Times 15px</span></p><p>Segundo párrafo.</p>'
        }),
        reg('InformesComponent', 'Informe (alias de Observaciones)', '<p>Informe breve.</p>'),

        // ---- valores simples
        conParams(reg('ValorNumericoComponent', 'Glucemia', 98), { unit: ' mg/dl' }),
        reg('PesoComponent', 'Peso', 82.5),
        reg('TemperaturaComponent', 'Temperatura', 38.2),
        conParams(reg('ValorFechaComponent', 'Fecha de última menstruación', new Date('2026-11-01T08:00:00-03:00')), { type: 'date' }),
        conParams(reg('UltimaFechaComponent', 'Fecha y hora de inicio de síntomas', new Date('2026-11-28T22:30:00-03:00')), { type: 'datetime' }),
        reg('SeleccionBinariaComponent', '¿Fumador?', { id: 'no', label: 'No' }),
        reg('SeleccionBinariaComponent', 'Consumo de alcohol', { id: 'Otro', descripcion: 'Ocasional, fines de semana' }),
        reg('SelectSnomedComponent', 'Antecedente', [snomed('diabetes mellitus tipo 2'), snomed('dislipemia')]),
        reg('SelectStaticComponent', 'Lateralidad', { id: 'der', label: 'Derecha' }),
        reg('SelectOrganizacionComponent', 'Derivado desde', { nombre: 'CENTRO DE SALUD VILLA FARREL - ZONA SANITARIA METROPOLITANA' }),
        reg('SelectProfesionalComponent', 'Profesionales intervinientes', [
            { apellido: 'MARTÍNEZ', nombre: 'ANA' }, { apellido: 'GÓMEZ RODRÍGUEZ', nombre: 'CARLOS ALBERTO' }
        ]),
        reg('SelectPrestacionComponent', 'Prestación relacionada', { term: 'ecografía abdominal' }),
        reg('SelectPorRefsetComponent', 'Factores de riesgo', [{ label: 'sedentarismo' }, { term: 'obesidad' }, { concepto: { term: 'tabaquismo pasivo' } }]),
        reg('ChecklistComponent', 'Checklist de seguridad quirúrgica', [{ label: 'Identidad confirmada' }, { term: 'Sitio marcado' }, { nombre: 'Consentimiento firmado' }]),
        reg('LactanciaComponent', 'Lactancia', [
            { checkbox: true, concepto: { term: 'lactancia materna exclusiva' } },
            { checkbox: false, concepto: { term: 'fórmula' } }
        ]),
        reg('LugarDeNacimientoComponent', 'Lugar de nacimiento', { nombre: 'HOSPITAL PROVINCIAL NEUQUÉN' }),
        reg('CalculoDeBostonComponent', 'Escala de Boston', { ci: 2, ct: 3, cd: 3, total: 8 }),

        // ---- moléculas y secciones (registroToHTML recursivo)
        reg('SignosVitalesComponent', 'Signos vitales', null, [
            reg('TensionArterialComponent', 'Tensión arterial', null, [
                reg('TensionSistolicaComponent', 'Tensión sistólica', 130),
                reg('TensionDiastolicaComponent', 'Tensión diastólica', 85)
            ]),
            reg('FrecuenciaCardiacaComponent', 'Frecuencia cardíaca', 92),
            reg('SaturacionOxigenoComponent', 'Saturación de oxígeno', 97),
            reg('ObservacionesComponent', 'Observación de signos vitales', 'Paciente taquicárdico al ingreso, normaliza a los 30 minutos.')
        ]),
        reg('SeccionadoComponent', 'Seccionado', null, [
            reg('SeccionComponent', 'Examen físico', '<p>Resumen de la sección <span style="font-size:20px">pegado 20px</span>.</p>', [
                reg('ObservacionesComponent', 'Abdomen', 'Doloroso en FID, Blumberg positivo.'),
                reg('MoleculaBaseComponent', 'Medidas antropométricas', null, [
                    reg('TallaComponent', 'Talla', 178),
                    reg('PesoComponent', 'Peso', 82.5),
                    reg('IndiceDeMasaCorporalComponent', 'Índice de masa corporal', null, [
                        reg('ValorNumericoComponent', 'IMC', 26.0),
                        reg('PercentiloDeMasaCorporalComponent', 'Percentilo', 75)
                    ])
                ])
            ]),
            reg('ElementoDeRegistroComponent', 'Plan terapéutico', 'Internación en sala de cirugía.', [
                reg('SeccionadoComponent', 'Sub-seccionado', null, [
                    reg('MoleculaBaseComponent', 'Molécula dentro de seccionado (depth 2: sin título)', null, [
                        reg('ObservacionesComponent', 'Indicación', 'Ayuno, hidratación parenteral, analgesia.')
                    ])
                ])
            ])
        ]),
        reg('FormulaBaseComponent', 'Filtrado glomerular estimado', 92, [
            reg('ValorNumericoComponent', 'Creatinina', 0.9),
            reg('FiltradoGlomerularComponent', 'Filtrado glomerular', 92)
        ], { valorManual: false }),

        // ---- solicitudes y medicamentos
        reg('SolicitudPrestacionDefaultComponent', 'ecografía abdominal', {
            solicitudPrestacion: {
                motivo: '<p>Dolor en fosa ilíaca derecha</p>',
                indicaciones: 'Ayuno de 6 horas. <b>Urgente</b>.',
                organizacionDestino: { nombre: 'HOSPITAL PROVINCIAL NEUQUEN - DR. EDUARDO CASTRO RENDON' },
                profesionalesDestino: [{ nombreCompleto: 'LÓPEZ, MARÍA' }, { nombreCompleto: 'DÍAZ, PEDRO' }],
                fechaTurno: new Date('2026-12-05T10:00:00-03:00'),
                prioridad: { nombre: 'Alta' },
                ayuno: true,
                extra: { peso: 82 }
            },
            template: [
                { type: 'datetime', key: 'fechaTurno', label: 'Fecha deseada', format: 'date' },
                { type: 'select', key: 'prioridad', label: 'Prioridad' },
                { type: 'bool', key: 'ayuno', label: 'Requiere ayuno' },
                { type: 'seccion', componentes: [{ type: 'number', key: 'extra.peso', label: 'Peso', suffix: 'kg' }] }
            ]
        }),
        reg('AutocitadoComponent', 'Autocitado', { solicitudPrestacion: { motivo: 'Control post operatorio en 7 días' } }),
        reg('RegistrarMedicamentoDefaultComponent', 'ibuprofeno 400 mg comprimido', {
            recetable: true, estado: 'activo', cantidad: 3, unidad: 'comprimidos', duracion: { cantidad: 5, unidad: 'días' },
            indicacion: 'Un comprimido cada 8 horas con las comidas.'
        }),
        reg('RecetaMedicaComponent', 'Receta médica', {
            medicamentos: [
                {
                    generico: { term: 'amoxicilina 500 mg + ácido clavulánico 125 mg comprimido recubierto' },
                    cantEnvases: 2, cantidad: 21, presentacion: { term: 'comprimido' },
                    dosisDiaria: { dosis: 1, intervalo: { nombre: '8 horas' }, dias: 7, notaMedica: 'Tomar con abundante agua, no suspender aunque mejoren los síntomas.' },
                    diagnostico: { term: 'apendicitis aguda con peritonitis localizada' },
                    obraSocial: { nombre: 'INSTITUTO DE SEGURIDAD SOCIAL DEL NEUQUEN', numeroAfiliado: '99887766/01' }
                },
                {
                    esMagistral: true, magistral: { nombre: 'Crema de urea al 10% en base emoliente 200 g' },
                    cantEnvases: 1, cantidad: 1, presentacion: { term: 'pote' },
                    dosisDiaria: { dias: 30, notaMedica: 'Aplicar dos veces por día.' },
                    diagnostico: { term: 'xerosis cutánea' }
                }
            ]
        }),
        reg('VacunasComponent', 'Vacunación', {
            vacuna: {
                fechaAplicacion: new Date('2026-11-30'), vacunador: { nombre: 'LAURA', apellido: 'SOSA' },
                categoria: { nombre: 'Calendario nacional' }, condicion: { nombre: 'Personal de salud' },
                vacuna: { nombre: 'Doble adultos (dT) - Difteria y tétanos' }, esquema: { nombre: 'Refuerzo' },
                dosis: { nombre: 'Refuerzo 10 años' }, lote: 'L-2026-0042', laboratorio: { nombre: 'Instituto Biológico Argentino' },
                fechaVencimiento: new Date('2027-06-30'), comentarios: 'Sin reacciones adversas inmediatas.'
            }
        }),
        reg('ProcedimientoDeEnfermeriaComponent', 'Procedimientos de enfermería', {
            prestacionesRealizadas: { viaPeriferica: true, curacionSimple: true, nebulizaciones: false, electrocardiograma: true },
            tiemposEmpleados: { charlaEducativa: 15, contencionEmocional: 20, derivaciones: 0 }
        }),
        reg('ObservacionesComponent', 'Registro después de enfermería (¿queda anidado?)', 'Si este texto aparece indentado, el template anterior dejó etiquetas abiertas.'),

        // ---- odontograma y adjuntos
        reg('OdontogramaRefsetComponent', 'Odontograma', {
            snapshot: odontograma,
            odontograma: {
                cuadranteSuperiorDerecho: dientes(1), cuadranteSuperiorIzquierdo: dientes(2),
                cuadranteInferiorIzquierdo: dientes(3), cuadranteInferiorDerecho: dientes(4),
                cuadranteSuperiorDerechoTemporal: [], cuadranteSuperiorIzquierdoTemporal: [],
                cuadranteInferiorIzquierdoTemporal: [], cuadranteInferiorDerechoTemporal: dientes(8)
            }
        }),
        reg('AdjuntarDocumentoComponent', 'Adjuntar documento', {
            documentos: [
                { id: 'adj-vertical', ext: 'jpg', descripcion: { term: 'radiografía de tórax frente' } },
                { id: 'adj-horizontal', ext: 'png', descripcion: { term: 'ecografía abdominal (apaisada)' } },
                { id: 'adj-angosta', ext: 'jpg', descripcion: { term: 'electrocardiograma tira de ritmo larga' } },
                { id: 'adj-chica', ext: 'jpeg', descripcion: { term: 'foto de lesión' } },
                { id: 'adj-pdf', ext: 'pdf', descripcion: { term: 'informe externo' } }
            ]
        }),

        // ---- internación
        reg('InternacionIngresoComponent', 'Informe de ingreso', {
            informeIngreso: {
                fechaIngreso: new Date('2026-11-29T23:10:00-03:00'), origen: 'Guardia', organizacionOrigen: { nombre: 'HOSPITAL HELLER' },
                motivo: 'Abdomen agudo quirúrgico', profesional: { apellido: 'FERNÁNDEZ', nombre: 'LUIS' },
                especialidades: [{ term: 'cirugía general' }, { term: 'clínica médica' }], asociado: 'Obra social',
                obraSocial: { nombre: 'ISSN' }, nroCarpeta: '12345', situacionLaboral: 'Trabaja o está de licencia',
                ocupacionHabitual: { nombre: 'Docente' }, nivelInstruccion: 'Universitario completo'
            }
        }, [reg('ObservacionesComponent', 'Observaciones de ingreso', 'Ingresa lúcido, hemodinámicamente estable.')]),
        reg('InternacionEgresoComponent', 'Informe de egreso', {
            InformeEgreso: {
                fechaEgreso: new Date('2026-12-02T11:00:00-03:00'), diasDeEstada: 3, tipoEgreso: { nombre: 'Alta médica' },
                diagnosticoPrincipal: { codigo: 'K35.8', nombre: 'Apendicitis aguda, otra y la no especificada', c2: false },
                otrosDiagnosticos: [{ codigo: 'I10', nombre: 'Hipertensión esencial' }, 'Dislipemia'],
                causaExterna: { comoSeProdujo: { nombre: 'No aplica' } },
                procedimientosQuirurgicos: [{ procedimiento: { nombre: 'Apendicectomía laparoscópica' }, fecha: new Date('2026-11-30') }]
            }
        }, [vacio('Registro vacío (se omite)')], { esPrimeraVez: true }),
        reg('InformeEpicrisisComponent', 'Epicrisis', {
            unidadOrganizativa: { term: 'servicio de cirugía general' }, fechaDesde: new Date('2026-11-29'), fechaHasta: new Date('2026-12-02')
        }, [
            reg('ObservacionesComponent', 'Resumen de internación', observacionLarga(2)),
            reg('MoleculaBaseComponent', 'Laboratorio al egreso', null, [
                reg('ValorNumericoComponent', 'Hemoglobina', 12.1),
                reg('ValorNumericoComponent', 'Leucocitos', 8900)
            ]),
            vacio('Sección vacía de epicrisis')
        ]),

        // ---- observación de varias páginas
        reg('ObservacionesComponent', 'Evolución (observación muy larga)', observacionLarga(28)),
        reg('ObservacionesComponent', 'Plan', 'Control en 7 días por consultorio externo de cirugía.')
    ];
}

// ---------------------------------------------------------------- componentes con DB reemplazada

class AdjuntarDocumentoSinGridFS extends AdjuntarDocumentoComponent {
    // Igual que getImages() pero el stream sale de una imagen generada en lugar de getArchivoAdjunto (GridFS/Drive).
    getImages() {
        const registro = (this as any).registro;
        return registro.valor.documentos
            .filter(doc => mime.lookup(doc.ext).indexOf('image') > -1)
            .map(async documento => {
                const { ancho, alto, color } = ADJUNTOS[documento.id];
                const png = await sharp(svgImagen(ancho, alto, documento.id, color)).png().toBuffer();
                const img = await streamToJpegDataUri(Readable.from(png), { maxWidth: 1024, quality: 40 });
                return { img, term: documento?.descripcion?.term };
            });
    }
}

class RecetaMedicaSinMongo extends RecetaMedicaComponent {
    async process() {
        const modelo = Receta as any;
        const { find, findOne } = modelo;
        modelo.find = () => ({ sort: async () => [{ idReceta: 'R-000123', estadoActual: { tipo: 'pendiente-dispensa' } }] });
        modelo.findOne = async () => ({ idReceta: 'R-000123' });
        try {
            await super.process();
        } finally {
            modelo.find = find;
            modelo.findOne = findOne;
        }
    }
}

class FirmaFixture extends InformeRupFirma {
    async process() {
        const firma = (await pngDataUri(svgImagen(900, 300, 'firma', '#fff'))).split(',')[1];
        this.data = {
            firma,
            detalle: 'FERNÁNDEZ, LUIS',
            detalle2: this.organizacion.nombre.substring(0, this.organizacion.nombre.indexOf('-')),
            matriculas: 'Médico MP 1234<br>Especialista en Cirugía General ME 5678'
        };
    }
}

class RupBodyCompleto extends InformeRupBody {
    async getFirmaHTML() {
        if (!this.validada()) {
            return null;
        }
        return new FirmaFixture({ documento: '20111222' }, this.prestacion.solicitud.organizacion).render();
    }
}

class RupFooterCompleto extends InformeRupFooter {
    async getDatosValidacion() {
        const validada = this.prestacion.estados[this.prestacion.estados.length - 1].tipo === 'validada';
        return validada ? { usuario: 'FERNÁNDEZ LUIS', matriculas: 'Médico MP 1234 - Especialista en Cirugía General ME 5678', fecha: '02/12/2026 11:20' } : null;
    }
}

// ---------------------------------------------------------------- informe

const ORGANIZACION = {
    nombre: 'HOSPITAL ZONAL DE ALTA COMPLEJIDAD DR. RAMÓN CARRILLO - SERVICIO DE CLÍNICA MÉDICA Y CUIDADOS INTERMEDIOS - SEDE CENTRO',
    direccion: { valor: 'Avenida Doctor Ramón Carrillo 1234, Barrio Sapere', ubicacion: { localidad: { nombre: 'San Carlos de Bariloche' } } },
    configuraciones: {}
};

const PACIENTE = {
    nombre: 'MARÍA DE LOS ÁNGELES GUADALUPE', apellido: 'FERNÁNDEZ DE LA SERNA RODRÍGUEZ', genero: 'femenino', documento: '30123456',
    fechaNacimiento: new Date('1983-05-14'),
    carpetaEfectores: [{ organizacion: { _id: 'org1' }, nroCarpeta: '12345-B' }]
};

const CAMA = { nombre: 'CAMA 12B', sectorName: 'Habitación 4, Piso 2, Ala Norte, Clínica Médica y Cuidados Intermedios' };

function prestacionCompleta(validada: boolean, odontograma: string) {
    const ejecucion = { tipo: 'ejecucion', createdAt: new Date('2026-11-30T10:00:00-03:00'), createdBy: { documento: '20111222' } };
    const validacion = { tipo: 'validada', createdAt: new Date('2026-12-02T11:20:00-03:00'), createdBy: { documento: '20111222' } };
    const estados = validada ? [ejecucion, validacion] : [ejecucion];
    return {
        _id: 'prest1',
        id: 'prest1',
        inicio: 'internacion',
        paciente: {
            obraSocial: {
                financiador: 'OBRA SOCIAL DEL PERSONAL DE LA ACTIVIDAD DEL TURF Y AFINES DE LA REPÚBLICA ARGENTINA Y PAÍSES LIMÍTROFES',
                numeroAfiliado: '99887766/01'
            }
        },
        solicitud: {
            fecha: new Date('2026-11-29T23:00:00-03:00'),
            tipoPrestacion: { term: 'Epicrisis de internación en servicio de cirugía general con evolución prolongada' },
            organizacion: ORGANIZACION,
            organizacionOrigen: { nombre: ORGANIZACION.nombre },
            profesionalOrigen: { nombre: 'ANA', apellido: 'MARTÍNEZ' },
            profesional: { nombre: 'LUIS ALBERTO', apellido: 'FERNÁNDEZ' },
            ambitoOrigen: 'internacion'
        },
        ejecucion: { fecha: new Date('2026-11-30T10:00:00-03:00'), organizacion: { id: 'org1' }, registros: registrosPrestacion(odontograma) },
        estados,
        estadoActual: estados[estados.length - 1]
    };
}

class InformeRupCompleto extends InformePDF {
    stylesUrl = [getAssetsURL('templates/rup/informes/sass/main.scss')];

    constructor(private validada: boolean) {
        super();
    }

    async process() {
        const elementos = ElementosRUPHTML as Record<string, unknown>;
        const originales = { adjunto: elementos.AdjuntarDocumentoComponent, receta: elementos.RecetaMedicaComponent };
        elementos.AdjuntarDocumentoComponent = AdjuntarDocumentoSinGridFS;
        elementos.RecetaMedicaComponent = RecetaMedicaSinMongo;
        try {
            const prestacion = prestacionCompleta(this.validada, await pngDataUri(odontogramaSvg()));
            this.header = new InformeRupHeader(prestacion, PACIENTE, ORGANIZACION, CAMA);
            this.body = new RupBodyCompleto(prestacion, PACIENTE, ORGANIZACION, null);
            this.footer = new RupFooterCompleto(prestacion, PACIENTE, ORGANIZACION, { usuario: { nombre: 'MARÍA', apellido: 'LÓPEZ' } });
            await super.process();
        } finally {
            elementos.AdjuntarDocumentoComponent = originales.adjunto;
            elementos.RecetaMedicaComponent = originales.receta;
        }
    }
}

// Sin opciones, igual que la ruta /rup/:idPrestacion (márgenes por defecto: 6cm arriba, 3.5cm abajo).
export const FIXTURES: Fixtures = {
    'rup-completo': { crear: () => new InformeRupCompleto(true) },
    'rup-completo-no-validada': { crear: () => new InformeRupCompleto(false) }
};
