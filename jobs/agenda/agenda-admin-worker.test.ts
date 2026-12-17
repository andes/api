import { EventEmitter } from 'events';
import { AgendaAdminService } from './agenda-admin.service';
import { AgendaWorker } from './agenda-worker';
import { buildCatalogReport } from './catalog';
import { JobConfigRepository } from './job-config.repository';
import { startMongoMemory } from './test-utils';

const { MongoClient } = require('mongodb');

jest.setTimeout(30000);

function makeFakeChild(exitCode = 0): any {
    const child: any = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();
    child.kill = jest.fn(() => true);
    setTimeout(() => child.emit('close', exitCode, null), 5);
    return child;
}

function createFakeAgenda() {
    const jobs = new Map<string, any>();
    let sequence = 0;
    const agenda: any = {
        jobs,
        definitions: {},
        processorActive: false,
        every: jest.fn(async (cron: string, name: string, data: any, options: any = {}) => {
            let job: any = Array.from(jobs.values()).find(item => item.name === name && item.type === 'single');
            if (!job) {
                job = { _id: `single-${++sequence}`, name, type: 'single' };
                jobs.set(job._id, job);
            }
            job.data = data;
            job.repeatInterval = cron;
            job.repeatTimezone = options.timezone;
            job.nextRunAt = new Date(Date.now() + 60000);
            return { attrs: { ...job } };
        }),
        now: jest.fn(async (name: string, data: any) => {
            const job: any = {
                _id: `manual-${++sequence}`,
                name,
                type: 'normal',
                data,
                nextRunAt: new Date(),
            };
            jobs.set(job._id, job);
            return { attrs: { ...job } };
        }),
        queryJobs: jest.fn(async (options: any = {}) => {
            let list = Array.from(jobs.values());
            if (options.name) {
                list = list.filter(job => job.name === options.name);
            }
            if (options.ids) {
                const ids = options.ids.map(String);
                list = list.filter(job => ids.includes(String(job._id)));
            }
            return { jobs: list.map(job => ({ ...job })), total: list.length };
        }),
        cancel: jest.fn(async ({ ids = [] }: any) => {
            let deleted = 0;
            ids.forEach((id: string) => {
                if (jobs.delete(String(id))) {
                    deleted++;
                }
            });
            return deleted;
        }),
        define: jest.fn((name: string, fn: any, options: any) => {
            agenda.definitions[name] = { fn, options };
        }),
        start: jest.fn(async () => {
            agenda.processorActive = true;
        }),
        stop: jest.fn(async () => {
            agenda.processorActive = false;
        }),
        isActiveJobProcessor: jest.fn(() => !!agenda.processorActive),
        getLogs: jest.fn(async () => ({ entries: [], total: 0 })),
    };
    return agenda;
}

function createFakeConnection(agenda: any, db: any) {
    const close = jest.fn(async () => {
        if (agenda.isActiveJobProcessor()) {
            await agenda.stop();
        }
    });
    return {
        agenda,
        backend: { disconnect: jest.fn() },
        client: { close: jest.fn() },
        db,
        close,
    };
}

describe('Agenda en ANDES: admin sin worker y worker dedicado', () => {
    let mongod: any;
    let client: any;
    let db: any;
    const projectRoot = require('path').resolve(__dirname, '../..');
    const catalogReport = buildCatalogReport({ projectRoot });

    beforeAll(async () => {
        const started = await startMongoMemory();
        mongod = started.mongod;
        client = new MongoClient(started.uri);
        await client.connect();
        db = client.db();
    });

    afterAll(async () => {
        if (client) {
            await client.close();
        }
        if (mongod) {
            await mongod.stop();
        }
    });

    beforeEach(async () => {
        await db.collection('agendaJobConfigs').deleteMany({});
    });

    it('admin service persiste configuración, sincroniza Agenda y nunca inicia el procesador', async () => {
        const agenda = createFakeAgenda();
        const connection = createFakeConnection(agenda, db);
        const service = new AgendaAdminService({
            catalogReport,
            connectionFactory: async () => connection,
            controllerFactory: async () => ({ getJobs: jest.fn() }),
            middlewareFactory: async () => (_req: any, _res: any, next: any) => next(),
        });

        try {
            await service.initialize();
            expect(service.isProcessorActive()).toBe(false);
            expect(agenda.start).not.toHaveBeenCalled();

            const configs = await service.listConfigs();
            expect(configs).toHaveLength(34);
            expect(configs.find(config => config.name === 'roboSenderJob')).toMatchObject({
                name: 'roboSenderJob',
                action: './jobs/roboSenderJob',
                enabled: true,
                cron: '*/5 * * * * *',
                concurrency: false,
            });
            expect(configs.find(config => config.name === 'actualizarAgendasJob')).toMatchObject({
                name: 'actualizarAgendasJob',
                action: './jobs/actualizarAgendasJob',
                enabled: false,
                cron: '0 0 0 1 1 *',
            });

            const updated = await service.updateConfig('roboSenderJob', {
                cron: '0 4 * * * *',
                timeoutMs: 5000,
                timezone: 'UTC',
            }, 'admin');
            expect(updated.before.cron).toBe('*/5 * * * * *');
            expect(updated.after.cron).toBe('0 4 * * * *');
            expect(updated.after.updatedBy).toBe('admin');
            expect(agenda.every).toHaveBeenLastCalledWith(
                '0 4 * * * *',
                'roboSenderJob',
                { recurring: true, manual: false },
                { timezone: 'UTC' },
            );

            const recurrence = await agenda.queryJobs({ name: 'roboSenderJob' });
            expect(recurrence.jobs.filter((job: any) => job.type === 'single')).toHaveLength(1);

            await expect(service.updateConfig('roboSenderJob', { cron: 'inválido' }, 'admin'))
                .rejects.toMatchObject({ status: 422 });
            const afterInvalid = await service.getConfig('roboSenderJob');
            expect(afterInvalid.cron).toBe('0 4 * * * *');

            const run = await service.runNow('roboSenderJob');
            expect(run.id).toBeTruthy();
            expect(run.name).toBe('roboSenderJob');
            expect(agenda.now).toHaveBeenCalledWith('roboSenderJob', { manual: true });
            const manual = agenda.jobs.get(run.id);
            expect(manual.type).toBe('normal');
            expect(manual.lastRunAt).toBeFalsy();
            expect(agenda.start).not.toHaveBeenCalled();
            expect(service.isProcessorActive()).toBe(false);

            const migration = await service.getMigrationReport();
            expect(migration.configured).toBe(34);
            expect(migration.migrated).toHaveLength(34);
            expect(migration.omitted).toEqual([]);
        } finally {
            await service.close();
            expect(connection.close).toHaveBeenCalled();
        }
    });

    it('deshabilitar un job cancela el recurrente sin borrar ejecuciones manuales', async () => {
        const agenda = createFakeAgenda();
        const connection = createFakeConnection(agenda, db);
        const service = new AgendaAdminService({
            catalogReport,
            connectionFactory: async () => connection,
            controllerFactory: async () => ({ getJobs: jest.fn() }),
            middlewareFactory: async () => (_req: any, _res: any, next: any) => next(),
        });
        try {
            await service.initialize();
            await service.runNow('roboSenderJob');
            await service.updateConfig('roboSenderJob', { enabled: false }, 'admin');
            const jobs = await agenda.queryJobs({ name: 'roboSenderJob' });
            expect(jobs.jobs.filter((job: any) => job.type === 'single')).toHaveLength(0);
            expect(jobs.jobs.filter((job: any) => job.type === 'normal')).toHaveLength(1);

            await service.updateConfig('roboSenderJob', { enabled: true }, 'admin');
            const after = await agenda.queryJobs({ name: 'roboSenderJob' });
            expect(after.jobs.filter((job: any) => job.type === 'single')).toHaveLength(1);
        } finally {
            await service.close();
        }
    });

    it('worker registra handlers, sincroniza recurrencias, inicia una vez y ejecuta el wrapper', async () => {
        const repository = new JobConfigRepository(db, catalogReport.catalog);
        await repository.ensureIndexes();
        await repository.seedMissing(catalogReport.catalog);
        await repository.updateConfig('roboSenderJob', { cron: '* * * * * *' }, 'admin');

        const agenda = createFakeAgenda();
        const connection = createFakeConnection(agenda, db);
        const spawn = jest.fn(() => makeFakeChild(0));
        const worker = new AgendaWorker(connection as any, repository, catalogReport.catalog, { spawn });
        try {
            await worker.start();
            expect(worker.isStarted()).toBe(true);
            expect(agenda.define).toHaveBeenCalledTimes(34);
            expect(agenda.define.mock.calls[0][0]).toBe('roboSenderJob');
            expect(agenda.every).toHaveBeenCalledTimes(1);
            expect(agenda.every).toHaveBeenCalledWith(
                '* * * * * *',
                'roboSenderJob',
                { recurring: true, manual: false },
                { timezone: catalogReport.catalog[0].defaultTimezone },
            );
            expect(agenda.start).toHaveBeenCalledTimes(1);

            const handler = agenda.definitions.roboSenderJob.fn;
            await handler({ attrs: { data: { manual: true } } });
            expect(spawn).toHaveBeenCalledWith(
                process.execPath,
                ['jobs/manual.js', './jobs/roboSenderJob'],
                expect.objectContaining({ env: process.env }),
            );

            await worker.start();
            expect(agenda.start).toHaveBeenCalledTimes(1);
        } finally {
            await worker.stop();
        }
    });

    it('un fallo del handler se rechaza y la recurrencia sigue programada', async () => {
        const repository = new JobConfigRepository(db, catalogReport.catalog);
        await repository.ensureIndexes();
        await repository.seedMissing(catalogReport.catalog);

        const agenda = createFakeAgenda();
        const connection = createFakeConnection(agenda, db);
        const spawn = jest.fn(() => makeFakeChild(1));
        const worker = new AgendaWorker(connection as any, repository, catalogReport.catalog, { spawn });
        try {
            await worker.start();
            const handler = agenda.definitions.roboSenderJob.fn;
            await expect(handler({ attrs: { data: { manual: true } } }))
                .rejects.toThrow(/código 1/);
            const jobs = await agenda.queryJobs({ name: 'roboSenderJob' });
            expect(jobs.jobs.filter((job: any) => job.type === 'single')).toHaveLength(1);
            expect(agenda.cancel).not.toHaveBeenCalled();
        } finally {
            await worker.stop();
        }
    });

    it('reiniciar el worker sobre la misma configuración no duplica el recurrente', async () => {
        const repository = new JobConfigRepository(db, catalogReport.catalog);
        await repository.ensureIndexes();
        await repository.seedMissing(catalogReport.catalog);

        const sharedAgenda = createFakeAgenda();
        const connection1 = createFakeConnection(sharedAgenda, db);
        const worker1 = new AgendaWorker(connection1 as any, repository, catalogReport.catalog, {
            spawn: () => makeFakeChild(0),
        });
        await worker1.start();
        await worker1.stop();

        const connection2 = createFakeConnection(sharedAgenda, db);
        const worker2 = new AgendaWorker(connection2 as any, repository, catalogReport.catalog, {
            spawn: () => makeFakeChild(0),
        });
        try {
            await worker2.start();
            const jobs = await sharedAgenda.queryJobs({ name: 'roboSenderJob' });
            expect(jobs.jobs.filter((job: any) => job.type === 'single')).toHaveLength(1);
        } finally {
            await worker2.stop();
        }
    });
});
