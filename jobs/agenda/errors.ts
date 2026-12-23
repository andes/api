export class JobsAdminError extends Error {
    status: number;
    code: string;
    details?: Array<{ field: string; message: string }>;

    constructor(status: number, code: string, message: string, details?: Array<{ field: string; message: string }>) {
        super(message);
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

export function validationError(message: string, details: Array<{ field: string; message: string }>): JobsAdminError {
    return new JobsAdminError(422, 'VALIDATION_ERROR', message, details);
}

export function notFoundError(message = 'Recurso no encontrado'): JobsAdminError {
    return new JobsAdminError(404, 'NOT_FOUND', message);
}
