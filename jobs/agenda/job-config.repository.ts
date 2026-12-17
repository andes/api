import { AgendaJobDefinition, buildCatalogReport, DEFAULT_AGENDA_TIMEZONE, DEFAULT_JOB_TIMEOUT_MS } from './catalog';
import { notFoundError, validationError } from './errors';
import { validateJobConfig, validateJobConfigUpdate, validateCronAndTimezone } from './validation';

export interface AgendaJobConfig {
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

export interface JobConfigInput {
    enabled?: boolean;
    cron?: string;
    timezone?: string;
    timeoutMs?: number;
    concurrency?: boolean | number;
}

export interface PublicJobConfig {
    name: string;
    action: string;
    description: string;
    enabled: boolean;
    cron: string;
    timezone: string;
    timeoutMs: number;
    concurrency: boolean | number;
    supportsTimeout: boolean;
    supportsConcurrency: boolean;
    defaults: {
        cron: string;
        timezone: string;
        timeoutMs: number;
        concurrency: boolean;
    };
    updatedBy?: string;
    updatedAt: Date;
}

export interface SeedReport {
    seeded: string[];
    existing: string[];
}

export interface MigrationReport {
    configured: number;
    migrated: Array<{
        name: string;
        action: string;
        cron: string;
        timeoutMs: number;
        concurrency: boolean | number;
    }>;
    omitted: Array<{ action?: string; when?: string; reason: string }>;
    seeded: string[];
}

export class JobConfigRepository {
    private readonly collection: any;
    private readonly catalog: AgendaJobDefinition[];

    constructor(db: any, catalog?: AgendaJobDefinition[]) {
        this.catalog = catalog || buildCatalogReport().catalog;
        this.collection = db.collection('agendaJobConfigs');
    }

    async ensureIndexes(): Promise<void> {
        await this.collection.createIndex({ name: 1 }, { unique: true, name: 'agendaJobConfigs_name_unique' });
    }

    private defaultsFromDefinition(definition: AgendaJobDefinition, now: Date): AgendaJobConfig {
        return {
            name: definition.name,
            enabled: definition.defaultEnabled !== false,
            cron: definition.defaultCron,
            timezone: definition.defaultTimezone,
            action: definition.action,
            timeoutMs: definition.defaultTimeoutMs,
            concurrency: definition.defaultConcurrency,
            createdAt: now,
            updatedAt: now,
        };
    }

    private normalizeDoc(doc: any): AgendaJobConfig {
        return {
            name: doc.name,
            enabled: doc.enabled !== false,
            cron: doc.cron,
            timezone: doc.timezone,
            action: doc.action,
            timeoutMs: doc.timeoutMs,
            concurrency: doc.concurrency,
            updatedBy: doc.updatedBy,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        };
    }

    async seedMissing(catalog: AgendaJobDefinition[] = this.catalog): Promise<SeedReport> {
        const seeded: string[] = [];
        const existing: string[] = [];
        const now = new Date();
        for (const definition of catalog) {
            const defaults = this.defaultsFromDefinition(definition, now);
            const result = await this.collection.updateOne(
                { name: definition.name },
                { $setOnInsert: defaults },
                { upsert: true },
            );
            if (result && result.upsertedCount && result.upsertedCount > 0) {
                seeded.push(definition.name);
            } else {
                existing.push(definition.name);
            }
        }
        return { seeded, existing };
    }

    async findAll(): Promise<AgendaJobConfig[]> {
        const docs = await this.collection.find({}).sort({ name: 1 }).toArray();
        return docs.map((doc: any) => this.normalizeDoc(doc));
    }

    async findByName(name: string): Promise<AgendaJobConfig | null> {
        const doc = await this.collection.findOne({ name });
        return doc ? this.normalizeDoc(doc) : null;
    }

    async updateConfig(name: string, input: JobConfigInput, updatedBy?: string): Promise<AgendaJobConfig> {
        validateJobConfigUpdate(input);
        const definition = this.catalog.find(item => item.name === name);
        if (!definition) {
            throw notFoundError(`Job ${name} no encontrado en el catálogo`);
        }
        const current = await this.findByName(name);
        if (!current) {
            throw notFoundError(`Configuración de job ${name} no encontrada`);
        }

        const next = {
            enabled: input.enabled !== undefined ? input.enabled : current.enabled,
            cron: input.cron !== undefined ? input.cron.trim() : current.cron,
            timezone: input.timezone !== undefined ? input.timezone.trim() : current.timezone,
            timeoutMs: input.timeoutMs !== undefined ? input.timeoutMs : current.timeoutMs,
            concurrency: input.concurrency !== undefined ? input.concurrency : current.concurrency,
        };
        const details = validateCronAndTimezone(next.cron, next.timezone);
        if (details.length > 0) {
            throw validationError(details[0].message, details);
        }
        validateJobConfig(next);

        const update: Record<string, any> = {
            ...next,
            action: current.action || definition.action,
            updatedAt: new Date(),
        };
        if (updatedBy !== undefined) {
            update.updatedBy = updatedBy;
        }
        const updated = await this.collection.findOneAndUpdate(
            { name },
            { $set: update },
            { returnDocument: 'after' },
        );
        if (!updated) {
            throw notFoundError(`Configuración de job ${name} no encontrada`);
        }
        return this.normalizeDoc(updated);
    }

    toPublic(config: AgendaJobConfig): PublicJobConfig {
        const definition = this.catalog.find(item => item.name === config.name);
        return {
            name: config.name,
            action: config.action || (definition && definition.action) || config.name,
            description: (definition && definition.description) || `Job programado ${config.name}`,
            enabled: config.enabled,
            cron: config.cron,
            timezone: config.timezone,
            timeoutMs: config.timeoutMs,
            concurrency: config.concurrency,
            supportsTimeout: definition ? definition.supportsTimeout : true,
            supportsConcurrency: definition ? definition.supportsConcurrency : true,
            defaults: {
                cron: definition ? definition.defaultCron : config.cron,
                timezone: definition ? definition.defaultTimezone : DEFAULT_AGENDA_TIMEZONE,
                timeoutMs: definition ? definition.defaultTimeoutMs : DEFAULT_JOB_TIMEOUT_MS,
                concurrency: definition ? definition.defaultConcurrency : false,
            },
            updatedBy: config.updatedBy,
            updatedAt: config.updatedAt,
        };
    }

    async listPublic(): Promise<PublicJobConfig[]> {
        const configs = await this.findAll();
        return configs
            .filter(config => this.catalog.some(definition => definition.name === config.name))
            .map(config => this.toPublic(config));
    }

    async migrationReport(catalogReport = buildCatalogReport({ jobs: undefined }), seedResult?: SeedReport): Promise<MigrationReport> {
        const seed = seedResult || await this.seedMissing(catalogReport.catalog);
        const configs = await this.findAll();
        return {
            configured: catalogReport.configured,
            migrated: configs
                .filter(config => catalogReport.catalog.some(definition => definition.name === config.name))
                .map(config => ({
                    name: config.name,
                    action: config.action,
                    cron: config.cron,
                    timeoutMs: config.timeoutMs,
                    concurrency: config.concurrency,
                })),
            omitted: catalogReport.omitted,
            seeded: seed.seeded,
        };
    }
}
