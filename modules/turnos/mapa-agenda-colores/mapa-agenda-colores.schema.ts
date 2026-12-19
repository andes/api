import { AuditPlugin } from '@andes/mongoose-plugin-audit';
import * as mongoose from 'mongoose';
import { SnomedConceptRaw } from '../../rup/schemas/snomed-concept';

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export const MapaAgendaColoresSchema = new mongoose.Schema({
    concepto: {
        type: SnomedConceptRaw,
        required: true
    },
    color: {
        type: String,
        required: true,
        trim: true,
        uppercase: true,
        validate: {
            validator: (value: string) => Boolean(value) && HEX_COLOR_REGEX.test(value),
            message: 'color debe ser un hexadecimal #RGB o #RRGGBB'
        }
    },
    activo: {
        type: Boolean,
        default: true
    }
});

MapaAgendaColoresSchema.plugin(AuditPlugin);

MapaAgendaColoresSchema.index({ 'concepto.conceptId': 1 }, { unique: true });
MapaAgendaColoresSchema.index({ activo: 1 });

export const MapaAgendaColores = mongoose.model(
    'mapa-agenda-colores',
    MapaAgendaColoresSchema,
    'mapa-agenda-colores'
);
