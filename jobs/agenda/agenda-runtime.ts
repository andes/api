import * as configPrivate from '../../config.private';
import { AgendaJobDefinition } from './catalog';

const runtime = require('./runtime.cjs');

export interface AgendaConnection {
    agenda: any;
    backend: any;
    client: any;
    db: any;
    close: () => Promise<void>;
}

export interface AgendaConnectionOptions {
    uri?: string;
    collection?: string;
    processEvery?: number;
    maxConcurrency?: number;
    defaultConcurrency?: number;
    defaultLockLifetime?: number;
    logging?: boolean;
    name?: string;
}

export function resolveAgendaMongoUri(): string {
    return process.env.AGENDA_MONGODB_URI
        || process.env.MONGO_MAIN
        || configPrivate.hosts.mongoDB_main.host;
}

export async function createAgendaConnection(options: AgendaConnectionOptions = {}): Promise<AgendaConnection> {
    const processEveryEnv = Number(process.env.AGENDA_PROCESS_EVERY_MS);
    const processEvery = options.processEvery !== undefined
        ? options.processEvery
        : (Number.isFinite(processEveryEnv) && processEveryEnv > 0 ? processEveryEnv : 1000);
    return runtime.createAgendaConnection({
        ...options,
        uri: options.uri || resolveAgendaMongoUri(),
        processEvery,
    });
}

export async function createAgendashController(agenda: any): Promise<any> {
    return runtime.createAgendashController(agenda);
}

export async function createAgendashMiddleware(agenda: any): Promise<any> {
    return runtime.createAgendashMiddleware(agenda);
}

export interface AgendaJobConfigDocument {
    name: string;
    enabled: boolean;
    cron: string;
    timezone: string;
    action: string;
    timeoutMs: number;
    concurrency: boolean | number;
    updatedBy?: string;
    createdAt: Date;
    updatedAt: Date;
}

export function definitionToDefaultConfig(definition: AgendaJobDefinition, now = new Date()): AgendaJobConfigDocument {
    return {
        name: definition.name,
        enabled: true,
        cron: definition.defaultCron,
        timezone: definition.defaultTimezone,
        action: definition.action,
        timeoutMs: definition.defaultTimeoutMs,
        concurrency: definition.defaultConcurrency,
        createdAt: now,
        updatedAt: now,
    };
}
