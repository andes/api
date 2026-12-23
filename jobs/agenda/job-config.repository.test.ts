import * as path from 'path';
import { buildCatalogReport } from './catalog';
import { JobConfigRepository } from './job-config.repository';
import { JobsAdminError } from './errors';
import { startMongoMemory } from './test-utils';
import { LEGACY_JOB_DEFAULT_CRON, LEGACY_JOB_MANIFEST } from './legacy-jobs';
import { validateCronAndTimezone } from './validation';

const { MongoClient } = require('mongodb');

jest.setTimeout(30000);

const EXCLUDED_HELPERS = [
    'especialidadExport',
    'exportNexosFichaSisa',
    'exportNexosSisa',
    'mapaDeCamasExport',
    'perinatalFechaFinEmbarazo',
    'migracionPecas',
];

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

    it('arma el catálogo con los 34 entrypoints y excluye helpers y migracionPecas', () => {
        const actual = buildCatalogReport({ projectRoot, timezone: 'UTC' });
        expect(actual.omitted).toEqual([]);
        expect(actual.catalog).toHaveLength(34);
        expect(actual.catalog.map(item => item.name).sort()).toEqual(
            LEGACY_JOB_MANIFEST.map(item => item.name).sort(),
        );

        const robo = actual.catalog.find(item => item.name === 'roboSenderJob');
        expect(robo).toMatchObject({
            action: './jobs/roboSenderJob',
            defaultCron: '*/5 * * * * *',
            defaultTimezone: 'UTC',
            defaultTimeoutMs: 600000,
            defaultConcurrency: false,
            defaultEnabled: true,
            supportsTimeout: true,
            supportsConcurrency: true,
        });

        const legacy = actual.catalog.find(item => item.name === 'actualizarAgendasJob');
        expect(legacy).toMatchObject({
            action: './jobs/actualizarAgendasJob',
            defaultCron: LEGACY_JOB_DEFAULT_CRON,
            defaultEnabled: false,
            defaultTimeoutMs: 600000,
            defaultConcurrency: false,
        });
        expect(actual.catalog.filter(item => item.defaultEnabled).map(item => item.name)).toEqual(['roboSenderJob']);

        expect(new Set(actual.catalog.map(item => item.action)).size).toBe(34);
        expect(new Set(actual.catalog.map(item => item.name)).size).toBe(34);
        actual.catalog.forEach(item => {
            expect(item.description).toBeTruthy();
            expect(item.description).not.toBe(`Job programado ${item.name}`);
            expect(validateCronAndTimezone(item.defaultCron, item.defaultTimezone)).toEqual([]);
        });

        EXCLUDED_HELPERS.forEach(helper => {
            expect(actual.catalog.some(item => item.action === `./jobs/${helper}`)).toBe(false);
            expect(actual.catalog.some(item => item.name === helper)).toBe(false);
        });
    });

    it('aplica prioridad a config.private y omite entradas inválidas o no ejecutables', () => {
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
                { when: '0 5 * * *', action: './jobs/especialidadExport' },
            ],
        });
        expect(custom.catalog).toHaveLength(34);
        expect(custom.configured).toBe(custom.catalog.length + custom.omitted.length);
        const robo = custom.catalog.find(item => item.name === 'roboSenderJob');
        expect(robo.defaultCron).toBe('*/5 * * * * *');
        expect(robo.defaultConcurrency).toBe(true);
        expect(robo.defaultTimeoutMs).toBe(1234);
        expect(robo.defaultEnabled).toBe(true);
        expect(custom.omitted.map(item => item.reason)).toEqual(expect.arrayContaining([
            'action requerido',
            'cron requerido',
            'handler no encontrado',
            'handler no ejecutable',
        ]));
    });

    it('seed idempotente crea los 34 jobs con los nuevos deshabilitados y sin pisar cambios', async () => {
        const catalog = buildCatalogReport({ projectRoot }).catalog;
        const first = await repository.seedMissing(catalog);
        expect(first.seeded).toHaveLength(34);
        expect(first.seeded).toContain('roboSenderJob');
        expect(first.seeded).toContain('actualizarAgendasJob');

        const robo = await repository.findByName('roboSenderJob');
        expect(robo).toBeTruthy();
        expect(robo.cron).toBe('*/5 * * * * *');
        expect(robo.action).toBe('./jobs/roboSenderJob');
        expect(robo.enabled).toBe(true);
        expect(robo.timeoutMs).toBe(600000);
        expect(robo.concurrency).toBe(false);

        const legacy = await repository.findByName('actualizarAgendasJob');
        expect(legacy).toBeTruthy();
        expect(legacy.enabled).toBe(false);
        expect(legacy.cron).toBe(LEGACY_JOB_DEFAULT_CRON);
        expect(legacy.action).toBe('./jobs/actualizarAgendasJob');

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

        await repository.updateConfig('actualizarAgendasJob', {
            cron: '0 2 * * * *',
            enabled: true,
        }, 'tester');

        const second = await repository.seedMissing(catalog);
        expect(second.seeded).toEqual([]);
        expect(second.existing).toHaveLength(34);

        const persistedRobo = await repository.findByName('roboSenderJob');
        expect(persistedRobo.cron).toBe('0 4 * * * *');
        expect(persistedRobo.enabled).toBe(false);
        expect(persistedRobo.timeoutMs).toBe(5000);
        expect(persistedRobo.concurrency).toBe(true);
        expect(persistedRobo.updatedBy).toBe('tester');

        const persistedLegacy = await repository.findByName('actualizarAgendasJob');
        expect(persistedLegacy.cron).toBe('0 2 * * * *');
        expect(persistedLegacy.enabled).toBe(true);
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
        expect(migration.configured).toBe(35);
        expect(migration.migrated).toHaveLength(34);
        expect(migration.migrated).toEqual(expect.arrayContaining([
            expect.objectContaining({
                name: 'roboSenderJob',
                action: './jobs/roboSenderJob',
                cron: '*/5 * * * * *',
                timeoutMs: 600000,
                concurrency: false,
            }),
            expect.objectContaining({
                name: 'jobLAMP',
                action: './jobs/jobLAMP',
                cron: LEGACY_JOB_DEFAULT_CRON,
            }),
        ]));
        expect(migration.omitted).toEqual([
            expect.objectContaining({ action: './jobs/inexistente', reason: 'handler no encontrado' }),
        ]);
    });

    it('omite una acción ausente, un helper no ejecutable y migra un entrypoint válido', async () => {
        const report = buildCatalogReport({
            projectRoot,
            jobs: [
                { when: '0 3 * * * *', action: './jobs/noExisteJob' },
                { when: '0 4 * * * *', action: './jobs/especialidadExport' },
                { when: '0 5 * * * *', action: './jobs/roboSenderJob' },
            ],
        });
        expect(report.catalog.some(item => item.name === 'roboSenderJob')).toBe(true);
        expect(report.omitted).toEqual(expect.arrayContaining([
            expect.objectContaining({ action: './jobs/noExisteJob', reason: 'handler no encontrado' }),
            expect.objectContaining({ action: './jobs/especialidadExport', reason: 'handler no ejecutable' }),
        ]));
        const migration = await repository.migrationReport(report);
        expect(migration.migrated.some(item => item.name === 'roboSenderJob')).toBe(true);
        expect(migration.migrated.some(item => item.action === './jobs/especialidadExport')).toBe(false);
    });
});
