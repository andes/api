const SENSITIVE_KEY = /(password|passwd|contrasena|secret|token|authorization|cookie|api[_-]?key|email|correo|dni|documento|cuil|cuit|telefono|phone|direccion|address)/i;
const EMAIL_VALUE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MAX_DEPTH = 5;
const MAX_ARRAY_ITEMS = 20;
const MAX_OBJECT_KEYS = 50;
const MAX_STRING_LENGTH = 300;
const MAX_SERIALIZED_LENGTH = 2000;

function maskValue(): string {
    return '***';
}

function sanitizeValue(value: unknown, depth: number, seen: WeakSet<object>): unknown {
    if (depth > MAX_DEPTH) {
        return '[TRUNCATED]';
    }
    if (value === null || value === undefined) {
        return value;
    }
    if (typeof value === 'string') {
        if (EMAIL_VALUE.test(value)) {
            return maskValue();
        }
        return value.length > MAX_STRING_LENGTH
            ? `${value.slice(0, MAX_STRING_LENGTH)}...`
            : value;
    }
    if (typeof value !== 'object') {
        return value;
    }
    if (value instanceof Date) {
        return value.toISOString();
    }
    if (seen.has(value as object)) {
        return '[CIRCULAR]';
    }
    seen.add(value as object);

    try {
        if (Array.isArray(value)) {
            const items = value.slice(0, MAX_ARRAY_ITEMS).map(item => sanitizeValue(item, depth + 1, seen));
            if (value.length > MAX_ARRAY_ITEMS) {
                items.push(`[${value.length - MAX_ARRAY_ITEMS} elementos omitidos]`);
            }
            return items;
        }

        const result: Record<string, unknown> = {};
        const entries = Object.entries(value as Record<string, unknown>);
        for (const [key, child] of entries.slice(0, MAX_OBJECT_KEYS)) {
            result[key] = SENSITIVE_KEY.test(key)
                ? maskValue()
                : sanitizeValue(child, depth + 1, seen);
        }
        if (entries.length > MAX_OBJECT_KEYS) {
            result._omitidos = entries.length - MAX_OBJECT_KEYS;
        }
        return result;
    } finally {
        seen.delete(value as object);
    }
}

function safeStringify(value: unknown): string {
    try {
        return JSON.stringify(value) || 'null';
    } catch (error) {
        return '"[TRUNCATED]"';
    }
}

export function sanitizeJobData(data: unknown): unknown {
    if (data === undefined) {
        return undefined;
    }
    const sanitized = sanitizeValue(data, 0, new WeakSet<object>());
    const serialized = safeStringify(sanitized);
    if (serialized.length > MAX_SERIALIZED_LENGTH) {
        return {
            truncated: true,
            preview: `${serialized.slice(0, 500)}...`,
        };
    }
    return sanitized;
}

export function sanitizeAgendashResponse(body: unknown): unknown {
    if (!body || typeof body !== 'object') {
        return body;
    }
    const response = body as {
        jobs?: Array<{ job?: { data?: unknown } }>;
        entries?: Array<{ meta?: unknown }>;
    };
    if (Array.isArray(response.jobs)) {
        return {
            ...response,
            jobs: response.jobs.map(item => {
                if (!item || typeof item !== 'object' || !item.job) {
                    return item;
                }
                return {
                    ...item,
                    job: {
                        ...item.job,
                        data: sanitizeJobData(item.job.data),
                    },
                };
            }),
        };
    }
    if (Array.isArray(response.entries)) {
        return {
            ...response,
            entries: response.entries.map(entry => {
                if (!entry || typeof entry !== 'object') {
                    return entry;
                }
                return {
                    ...entry,
                    meta: entry.meta !== undefined ? sanitizeJobData(entry.meta) : entry.meta,
                };
            }),
        };
    }
    return body;
}
