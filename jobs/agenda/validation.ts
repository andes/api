import { validationError } from './errors';

const { CronExpressionParser } = require('cron-parser');

export interface JobConfigValidationInput {
    cron: string;
    timezone: string;
    timeoutMs: number;
    concurrency: boolean | number;
}

export interface JobConfigValidationUpdate {
    enabled?: boolean;
    cron?: string;
    timezone?: string;
    timeoutMs?: number;
    concurrency?: boolean | number;
}

export function validateCronAndTimezone(cron: string, timezone: string): Array<{ field: string; message: string }> {
    const details: Array<{ field: string; message: string }> = [];
    if (!cron || typeof cron !== 'string') {
        details.push({ field: 'cron', message: 'El cron es requerido' });
    }
    if (!timezone || typeof timezone !== 'string') {
        details.push({ field: 'timezone', message: 'La zona horaria es requerida' });
    } else {
        try {
            // Valida zona IANA sin depender de librerías extra.
            Intl.DateTimeFormat('en-US', { timeZone: timezone });
        } catch (error) {
            details.push({ field: 'timezone', message: 'Zona horaria inválida' });
        }
    }
    if (details.length === 0) {
        try {
            CronExpressionParser.parse(cron, { tz: timezone });
        } catch (error) {
            details.push({ field: 'cron', message: 'Expresión cron inválida' });
        }
    }
    return details;
}

export function validateJobConfig(input: JobConfigValidationInput): void {
    const details = validateCronAndTimezone(input.cron, input.timezone);

    if (!Number.isInteger(input.timeoutMs) || input.timeoutMs < 1) {
        details.push({ field: 'timeoutMs', message: 'timeoutMs debe ser un entero positivo' });
    }
    const concurrencyValid = typeof input.concurrency === 'boolean'
        || (Number.isInteger(input.concurrency) && (input.concurrency as number) >= 1);
    if (!concurrencyValid) {
        details.push({ field: 'concurrency', message: 'concurrency debe ser booleano o un entero positivo' });
    }

    if (details.length > 0) {
        throw validationError(details[0].message, details);
    }
}

export function validateJobConfigUpdate(input: JobConfigValidationUpdate): void {
    const details: Array<{ field: string; message: string }> = [];
    if (input.enabled !== undefined && typeof input.enabled !== 'boolean') {
        details.push({ field: 'enabled', message: 'enabled debe ser booleano' });
    }
    if (input.cron !== undefined && (typeof input.cron !== 'string' || input.cron.trim().length === 0)) {
        details.push({ field: 'cron', message: 'El cron es requerido' });
    }
    if (input.timezone !== undefined && (typeof input.timezone !== 'string' || input.timezone.trim().length === 0)) {
        details.push({ field: 'timezone', message: 'La zona horaria es requerida' });
    }
    if (input.timeoutMs !== undefined && (!Number.isInteger(input.timeoutMs) || input.timeoutMs < 1)) {
        details.push({ field: 'timeoutMs', message: 'timeoutMs debe ser un entero positivo' });
    }
    if (input.concurrency !== undefined) {
        const valid = typeof input.concurrency === 'boolean'
            || (Number.isInteger(input.concurrency) && input.concurrency >= 1);
        if (!valid) {
            details.push({ field: 'concurrency', message: 'concurrency debe ser booleano o un entero positivo' });
        }
    }
    if (details.length > 0) {
        throw validationError(details[0].message, details);
    }
}
