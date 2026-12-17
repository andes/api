import {
    AgendaConnection,
    AgendaConnectionOptions,
    createAgendaConnection,
    createAgendashController,
    createAgendashMiddleware,
    resolveAgendaMongoUri,
} from './agenda-runtime';
import { AgendaJobDefinition, buildCatalogReport, CatalogReport, findJobDefinition } from './catalog';
import { JobConfigInput, JobConfigRepository, MigrationReport, PublicJobConfig } from './job-config.repository';
import { MANUAL_JOB_DATA, syncRecurringSchedule } from './job-scheduler';
import { notFoundError } from './errors';

export interface AgendaAdminServiceOptions {
    uri?: string;
    catalogReport?: CatalogReport;
    connectionOptions?: Partial<AgendaConnectionOptions>;
    skipAgendash?: boolean;
    connectionFactory?: (options?: AgendaConnectionOptions) => Promise<AgendaConnection>;
    controllerFactory?: (agenda: any) => Promise<any>;
    middlewareFactory?: (agenda: any) => Promise<any>;
}

export interface UpdateJobConfigResult {
    before: PublicJobConfig;
    after: PublicJobConfig;
}

export class AgendaAdminService {
    private connection: AgendaConnection | null = null;
    private repository: JobConfigRepository | null = null;
    private controller: any = null;
    private agendashMiddleware: any = null;
    private catalog: AgendaJobDefinition[] = [];
    private catalogReport: CatalogReport | null = null;
    private initPromise: Promise<void> | null = null;

    constructor(private readonly options: AgendaAdminServiceOptions = {}) {}

    async initialize(): Promise<void> {
        if (this.connection && this.repository && this.controller && this.agendashMiddleware) {
            return;
        }
        if (this.initPromise) {
            return this.initPromise;
        }
        this.initPromise = (async () => {
            const report = this.options.catalogReport || buildCatalogReport();
            const connectionFactory = this.options.connectionFactory || createAgendaConnection;
            const connection = await connectionFactory({
                ...(this.options.connectionOptions || {}),
                uri: (this.options.connectionOptions && this.options.connectionOptions.uri)
                    || this.options.uri
                    || resolveAgendaMongoUri(),
            });
            const repository = new JobConfigRepository(connection.db, report.catalog);
            await repository.ensureIndexes();
            await repository.seedMissing(report.catalog);
            const controllerFactory = this.options.controllerFactory || createAgendashController;
            const middlewareFactory = this.options.middlewareFactory || createAgendashMiddleware;
            const controller = await controllerFactory(connection.agenda);
            const agendashMiddleware = await middlewareFactory(connection.agenda);
            this.connection = connection;
            this.repository = repository;
            this.catalog = report.catalog;
            this.catalogReport = report;
            this.controller = controller;
            this.agendashMiddleware = agendashMiddleware;
        })().catch(error => {
            this.initPromise = null;
            throw error;
        });
        return this.initPromise;
    }

    private ensureInitialized(): void {
        if (!this.connection || !this.repository || !this.controller || !this.agendashMiddleware || !this.catalogReport) {
            throw new Error('AgendaAdminService no está inicializado');
        }
    }

    getAgenda(): any {
        this.ensureInitialized();
        return this.connection.agenda;
    }

    getDb(): any {
        this.ensureInitialized();
        return this.connection.db;
    }

    getRepository(): JobConfigRepository {
        this.ensureInitialized();
        return this.repository;
    }

    getController(): any {
        this.ensureInitialized();
        return this.controller;
    }

    getAgendashMiddleware(): any {
        this.ensureInitialized();
        return this.agendashMiddleware;
    }

    isProcessorActive(): boolean {
        if (!this.connection || !this.connection.agenda) {
            return false;
        }
        const agenda = this.connection.agenda;
        return !!(agenda.isActiveJobProcessor && agenda.isActiveJobProcessor());
    }

    async listConfigs(): Promise<PublicJobConfig[]> {
        await this.initialize();
        this.ensureInitialized();
        await this.repository.seedMissing(this.catalog);
        return this.repository.listPublic();
    }

    async getConfig(name: string): Promise<PublicJobConfig> {
        await this.initialize();
        this.ensureInitialized();
        await this.repository.seedMissing(this.catalog);
        if (!findJobDefinition(name, this.catalog)) {
            throw notFoundError(`Job ${name} no encontrado en el catálogo`);
        }
        const config = await this.repository.findByName(name);
        if (!config) {
            throw notFoundError(`Configuración de job ${name} no encontrada`);
        }
        return this.repository.toPublic(config);
    }

    async updateConfig(name: string, input: JobConfigInput, updatedBy?: string): Promise<UpdateJobConfigResult> {
        await this.initialize();
        this.ensureInitialized();
        await this.repository.seedMissing(this.catalog);
        if (!findJobDefinition(name, this.catalog)) {
            throw notFoundError(`Job ${name} no encontrado en el catálogo`);
        }
        const current = await this.repository.findByName(name);
        if (!current) {
            throw notFoundError(`Configuración de job ${name} no encontrada`);
        }
        const before = this.repository.toPublic(current);
        const updated = await this.repository.updateConfig(name, input, updatedBy);
        await syncRecurringSchedule(this.getAgenda(), updated);
        const after = this.repository.toPublic(updated);
        return { before, after };
    }

    async runNow(name: string): Promise<{ id?: string; name: string; type?: string; nextRunAt?: Date | null }> {
        await this.initialize();
        this.ensureInitialized();
        if (!findJobDefinition(name, this.catalog)) {
            throw notFoundError(`Job ${name} no encontrado en el catálogo`);
        }
        const job = await this.getAgenda().now(name, { ...MANUAL_JOB_DATA });
        return {
            id: job.attrs._id ? String(job.attrs._id) : undefined,
            name,
            type: job.attrs.type,
            nextRunAt: job.attrs.nextRunAt,
        };
    }

    async getMigrationReport(): Promise<MigrationReport> {
        await this.initialize();
        this.ensureInitialized();
        return this.repository.migrationReport(this.catalogReport, undefined);
    }

    async close(): Promise<void> {
        if (this.initPromise) {
            try {
                await this.initPromise;
            } catch (error) {
                // Si falló la inicialización no hay conexión que cerrar.
            }
        }
        if (this.connection) {
            const connection = this.connection;
            this.connection = null;
            this.repository = null;
            this.controller = null;
            this.agendashMiddleware = null;
            this.initPromise = null;
            await connection.close();
        }
    }
}

export const agendaAdminService = new AgendaAdminService();
