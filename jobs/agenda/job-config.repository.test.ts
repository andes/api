import * as path from 'path';
import { buildCatalogReport } from './catalog';
import { JobConfigRepository } from './job-config.repository';
import { JobsAdminError } from './errors';
import { startMongoMemory } from './test-utils';

const { MongoClient } = require('mongodb');

jest.setTimeout(30000);

describe('Catálogo y configuración persistente de jobs ANDES', () => {
    const projectRoot = path.resolve(__dirname, '../..');
    let mongod: any;
    let uri: string;
    let client: any;
    let db: any;
    let repository: JobConfigRepository;

    beforeAll(async () => {
        const started = await startMongoMemory();
        mongod = started.mongod;
        uri = started.uri;
        client = new MongoClient(uri);
        await client.connect();
        db = client.db();
        repository = new JobConfigRepository(db, buildCatalogReport({ projectRoot }).catalog);
        await repository.ensureIndexes();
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

    it('mapea la lista jobs de config.private a catálogo y omite handlers inexistentes', () => {
        const actual = buildCatalogReport({ projectRoot, timezone: 'UTC' });
        expect(actual.omitted).toEqual([]);
        expect(actual.catalog).toHaveLength(1);
        expect(actual.catalog[0]).toMatchObject({
            name: 'roboSenderJob',
            action: './jobs/roboSenderJob',
            defaultCron: '*/5 * * * * *',
            defaultTimezone: 'UTC',
            defaultTimeoutMs: 600000,
            defaultConcurrency: false,
            supportsTimeout: true,
            supportsConcurrency: true,
        });

        const custom = buildCatalogReport({
            projectRoot,
            timezone: 'UTC',
            jobs: [
                {
                    when: '*/5 * * * * * ',
                    action: './jobs/roboSenderJob',
                    concurrent: true,
                    timeout: 1234,
                },
                { when: '0 3 * * *', action: '' },
                { when: '0 4 * * *', action: './jobs/noExisteJob' },
                { when: '', action: './jobs/roboSenderJob' },
            ],
        });
        expect(custom.configured).toBe(4);
        expect(custom.catalog).toHaveLength(1);
        expect(custom.catalog[0].defaultCron).toBe('*/5 * * * * *');
        expect(custom.catalog[0].defaultConcurrency).toBe(true);
        expect(custom.catalog[0].defaultTimeoutMs).toBe(1234);
        expect(custom.omitted.map(item => item.reason)).toEqual(expect.arrayContaining([
            'action requerido',
            'handler no encontrado',
        ]));
    });

    it('seed idempotente crea faltantes sin pisar cambios posteriores', async () => {
        const catalog = buildCatalogReport({ projectRoot }).catalog;
        const first = await repository.seedMissing(catalog);
        expect(first.seeded).toEqual(['roboSenderJob']);

        const created = await repository.findByName('roboSenderJob');
        expect(created).toBeTruthy();
        expect(created.cron).toBe('*/5 * * * * *');
        expect(created.action).toBe('./jobs/roboSenderJob');
        expect(created.enabled).toBe(true);
        expect(created.timeoutMs).toBe(600000);
        expect(created.concurrency).toBe(false);

        const updated = await repository.updateConfig('roboSenderJob', {
            cron: '0 4 * * * *',
            enabled: false,
            timeoutMs: 5000,
            concurrency: true,
            timezone: 'UTC',
        }, 'tester');
        expect(updated.cron).toBe('0 4 * * * *');
        expect(updated.enabled).toBe(false);
        expect(updated.updatedBy).toBe('tester');

        const second = await repository.seedMissing(catalog);
        expect(second.seeded).toEqual([]);
        expect(second.existing).toEqual(['roboSenderJob']);

        const persisted = await repository.findByName('roboSenderJob');
        expect(persisted.cron).toBe('0 4 * * * *');
        expect(persisted.enabled).toBe(false);
        expect(persisted.timeoutMs).toBe(5000);
        expect(persisted.concurrency).toBe(true);
        expect(persisted.updatedBy).toBe('tester');
    });

    it('rechaza cron inválido, timeout inválido y job desconocido conservando configuración', async () => {
        const catalog = buildCatalogReport({ projectRoot }).catalog;
        await repository.seedMissing(catalog);
        const before = await repository.findByName('roboSenderJob');

        await expect(repository.updateConfig('roboSenderJob', { cron: 'cron-malo' }))
            .rejects.toBeInstanceOf(JobsAdminError);
        await expect(repository.updateConfig('roboSenderJob', { timeoutMs: 0 }))
            .rejects.toBeInstanceOf(JobsAdminError);
        await expect(repository.updateConfig('roboSenderJob', { concurrency: 0 }))
            .rejects.toBeInstanceOf(JobsAdminError);
        await expect(repository.updateConfig('job-inexistente', { cron: '0 4 * * * *' }))
            .rejects.toMatchObject({ status: 404 });

        const after = await repository.findByName('roboSenderJob');
        expect(after.cron).toBe(before.cron);
        expect(after.timeoutMs).toBe(before.timeoutMs);
    });

    it('genera reporte de migrados y omitidos verificable', async () => {
        const report = buildCatalogReport({
            projectRoot,
            jobs: [
                { when: '*/5 * * * * *', action: './jobs/roboSenderJob' },
                { when: '*/5 * * * * *', action: './jobs/inexistente' },
            ],
        });
        const migration = await repository.migrationReport(report);
        expect(migration.configured).toBe(2);
        expect(migration.migrated).toEqual([
            expect.objectContaining({
                name: 'roboSenderJob',
                action: './jobs/roboSenderJob',
                cron: '*/5 * * * * *',
                timeoutMs: 600000,
                concurrency: false,
            }),
        ]);
        expect(migration.omitted).toEqual([
            expect.objectContaining({ action: './jobs/inexistente', reason: 'handler no encontrado' }),
        ]);
    });
});
