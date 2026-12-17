import * as debug from 'debug';
import { Logger } from '@andes/log';
import { Connections } from '../../connections';
import { sanitizeJobData } from '../../modules/jobs-admin/jobs-admin.sanitize';

const log = debug('jobs:audit');

export interface JobAuditLogger {
    log: (options: any) => Promise<any> | any;
}

let customAuditLogger: JobAuditLogger | null = null;

export function setJobAuditLogger(logger: JobAuditLogger | null): void {
    customAuditLogger = logger;
}

function getAuditLogger(): JobAuditLogger {
    if (customAuditLogger) {
        return customAuditLogger;
    }
    return new Logger({
        application: 'andes',
        connection: Connections.logs,
        module: 'jobs-admin',
        type: 'job-admin',
        bucketBy: 'h',
        bucketSize: 1000,
        expiredAt: '1 Y',
    });
}

export interface JobAuditEvent {
    action: string;
    result: 'success' | 'failure';
    job?: string;
    jobIds?: string[];
    data?: Record<string, any>;
    error?: any;
    req?: any;
}

export async function recordJobAudit(event: JobAuditEvent): Promise<void> {
    const req = event.req;
    const actor = req && req.user
        ? {
            id: req.user.usuario && (req.user.usuario.id || req.user.usuario._id),
            username: req.user.usuario && (req.user.usuario.username || req.user.usuario.documento || req.user.usuario.usuario),
            nombreCompleto: req.user.usuario && req.user.usuario.nombreCompleto,
        }
        : undefined;
    const organizacion = req && req.user && req.user.organizacion
        ? {
            id: req.user.organizacion.id || req.user.organizacion._id,
            nombre: req.user.organizacion.nombre,
        }
        : undefined;
    const data = {
        action: event.action,
        entity: 'job',
        job: event.job,
        jobIds: event.jobIds,
        result: event.result,
        actor,
        organizacion,
        ip: req ? req.ip : undefined,
        detail: sanitizeJobData(event.data),
    };
    const errorMessage = event.error
        ? (event.error instanceof Error ? event.error.message : String(event.error))
        : undefined;
    try {
        await getAuditLogger().log({
            action: event.action,
            data,
            req,
            level: event.result === 'success' ? 'info' : 'error',
            error: errorMessage,
        });
    } catch (auditError) {
        // Un fallo de auditoría no debe tumbar la operación de administración.
        log('error registrando auditoría de %s: %O', event.action, auditError);
    }
}
