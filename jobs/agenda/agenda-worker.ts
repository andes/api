import { AgendaJobDefinition } from './catalog';
import { AgendaConnection } from './agenda-runtime';
import { JobConfigRepository } from './job-config.repository';
import { createJobHandler, JobExecutorOptions, maxConcurrency } from './job-executor';
import { syncAllSchedules } from './job-scheduler';

export interface AgendaWorkerOptions extends JobExecutorOptions {
    logger?: { info: (...args: any[]) => void; error: (...args: any[]) => void };
}

export class AgendaWorker {
    private started = false;

    constructor(
        private readonly connection: AgendaConnection,
        private readonly repository: JobConfigRepository,
        private readonly catalog: AgendaJobDefinition[],
        private readonly options: AgendaWorkerOptions = {},
    ) {}

    async start(): Promise<void> {
        if (this.started) {
            return;
        }
        const configs = await this.repository.findAll();
        const configByName = new Map(configs.map(config => [config.name, config]));
        const runningCounts = new Map<string, number>();

        for (const definition of this.catalog) {
            const config = configByName.get(definition.name);
            const timeoutMs = config ? config.timeoutMs : definition.defaultTimeoutMs;
            const concurrency = config ? config.concurrency : definition.defaultConcurrency;
            const concurrencyOption = concurrency === true ? 100 : maxConcurrency(concurrency);
            const handler = createJobHandler(definition, this.repository, runningCounts, this.options);
            this.connection.agenda.define(definition.name, handler, {
                concurrency: concurrencyOption,
                lockLifetime: Math.max(timeoutMs + 60000, 120000),
            });
        }

        await syncAllSchedules(this.connection.agenda, configs);
        await this.connection.agenda.start();
        this.started = true;
        this.logInfo('Agenda worker iniciado', {
            jobs: this.catalog.map(definition => definition.name),
        });
    }

    async stop(): Promise<void> {
        if (!this.started) {
            return;
        }
        this.started = false;
        await this.connection.close();
    }

    isStarted(): boolean {
        return this.started;
    }

    private logInfo(message: string, data?: any): void {
        if (this.options.logger && this.options.logger.info) {
            this.options.logger.info(message, data);
        }
    }
}
