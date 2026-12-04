import { Schema, SchemaTypes, model } from 'mongoose';
import { SnomedConcept } from '../schemas/snomed-concept';
import * as OrganizacionSchema from '../../../core/tm/schemas/nombre';
import { AuditPlugin } from '@andes/mongoose-plugin-audit';
import { ProfesionalSubSchema } from '../../../core/tm/schemas/profesional';
import { ObraSocialSchema } from '../../obraSocial/schemas/obraSocial';
import { PacienteSubSchema } from '../../../core-v2/mpi/paciente/paciente.schema';
import { schema as procQuirurgicosSchema } from '../../../core/tm/schemas/procedimientoQuirurgico';
import { schema as Cie10 } from '../../../core/term/schemas/cie10';
import { schema as OcupacionSchema } from '../../../core/tm/schemas/ocupacion';

const CambioCamaSchema = new Schema({
    fecha: Date,
    idCama: SchemaTypes.ObjectId,
    unidadOrganizativa: SnomedConcept
}, { _id: false });

const InformeIngresoSchema = new Schema({
    fechaIngreso: {
        type: Date,
        required: true
    },
    esCensable: Boolean,
    origen: {
        tipo: String, // Origen hospitalización  enumerado?
        organizacionOrigen: { type: OrganizacionSchema, required: false }, // Organización origen - solo para "traslado"
        otraOrganizacion: { // solo para "traslado"
            type: String,
            required: false
        },
    },
    // datos estadisticos
    ocupacionHabitual: OcupacionSchema,
    situacionLaboral: {
        id: String,
        nombre: String
    },
    nivelInstruccion: {
        id: String,
        nombre: String
    },
    especialidades: [SnomedConcept],
    nroCarpeta: String, // evaluar continuidad de este dato
    motivo: String,

    profesional: ProfesionalSubSchema,
    paseAunidadOrganizativa: String, // verificar si se usa
    cobertura: {
        tipo: String, // ver que sea enumerado
        obraSocial: { // Obra social, ver si corresponde
            type: ObraSocialSchema,
            required: false
        },
    },
    asociado: String,
    horaNacimiento: Date,
    edadAlIngreso: String,
    financiador: String

});

const InformeEgresoSchema = new Schema({
    fechaEgreso: Date,
    nacimientos: [Schema.Types.Mixed], // ver si se usa
    procedimientosQuirurgicos: [
        {
            procedimiento: {
                // revisar no incluye campo  nom: que es una concatenacion de nombre y codigo
                type: procQuirurgicosSchema, required: false
            },
            fecha: Date,
        }
    ],
    causaExterna: {
        producidaPor: Schema.Types.Mixed, // acepta string o objeto
        lugar: Schema.Types.Mixed,
        comoSeProdujo: Schema.Types.Mixed
    },
    diasDeEstada: Number,
    tipoEgreso: {
        id: { type: String, required: false },
        nombre: { type: String, required: false },
        OrganizacionDestino: OrganizacionSchema,
        otraOrganizacion: { type: String, required: false }
    },
    diagnosticos: {
        principal: Cie10, // diagnosticoPrincipal
        secundarios: [Cie10], //  otrosDiagnosticos
        otrasCircunstancias: Cie10,
        diasEstadaOtrasCircunstancias: Number,
        diasDePermisoDeSalida: Number
    },
    terminacionEmbarazo: Date,
    edadGestacional: Number,
    paridad: Number,
    tipoParto: String
});

const InternacionEstadoSchema = new Schema({
    tipo: {
        type: String,
        enum: ['anulada', 'ejecucion', 'validada'],
        required: true,
    },
    fecha: {
        type: Date,
        required: true,
        default: Date.now
    }
});

export const InformeEstadisticaSchema = new Schema({
    organizacion: {
        type: OrganizacionSchema,
        required: true
    },
    unidadOrganizativa: {
        type: SnomedConcept,
        required: true
    },
    paciente: PacienteSubSchema,
    informeIngreso: {
        type: InformeIngresoSchema,
        required: true
    },
    informeEgreso: {
        type: InformeEgresoSchema,
        required: false
    },
    periodosCensables: [{ desde: Date, hasta: Date }],
    cambiosCamas: [CambioCamaSchema],
    estados: [InternacionEstadoSchema],
    estadoActual: InternacionEstadoSchema,

});

InternacionEstadoSchema.plugin(AuditPlugin);
InformeEstadisticaSchema.plugin(AuditPlugin);
InformeIngresoSchema.plugin(AuditPlugin);
InformeEgresoSchema.plugin(AuditPlugin);

export const InformeEstadistica = model('internacionFormEstadistica', InformeEstadisticaSchema, 'internacionFormEstadistica');
