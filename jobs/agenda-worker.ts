import * as debug from 'debug';
import { buildCatalogReport } from './agenda/catalog';
import { createAgendaConnection } from './agenda/agenda-runtime';
import { AgendaWorker } from './agenda/agenda-worker';
import { JobConfigRepository } from './agenda/job-config.repository';
import { startStandaloneJobsAdminServer, StandaloneJobsAdminServer } from '../modules/jobs-admin/jobs-admin.http';

const log = debug('jobs:worker');

async function main(): Promise<void> {
    const report = buildCatalogReport();
    const connection = await createAgendaConnection();
    const repository = new JobConfigRepository(connection.db, report.catalog);
    await repository.ensureIndexes();
    const seed = await repository.seedMissing(report.catalog);
    const worker = new AgendaWorker(connection, repository, report.catalog, {
        logger: {
            info: (message: string, data?: any) => log(message, data),
            error: (message: string, data?: any) => log(message, data),
        },
    });
    await worker.start();
    const jobNames = report.catalog.map(item => item.name).join(', ');

    let adminServer: StandaloneJobsAdminServer | null = null;
    if (process.env.AGENDA_ADMIN_ENABLED !== 'false') {
        adminServer = await startStandaloneJobsAdminServer();
        process.stdout.write(
            `[jobs] Administración de jobs disponible en ${adminServer.url} `
            + '(mismo login/permisos ANDES; AGENDA_ADMIN_ENABLED=false para deshabilitar)\n',
        );
    }
    process.stdout.write(
        `[jobs] Worker Agenda iniciado (proceso dedicado). Jobs: ${jobNames || 'ninguno'}. `
        + 'La API HTTP de ANDES sigue siendo otro proceso (puerto 3002)\n',
    );
    log('worker listo', {
        catalog: report.catalog.map(item => item.name),
        omitted: report.omitted,
        seeded: seed.seeded,
    });

    let closing = false;
    const shutdown = async (signal: string) => {
        if (closing) {
            return;
        }
        closing = true;
        log('cerrando worker por señal %s', signal);
        try {
            if (adminServer) {
                await adminServer.close();
            }
            await connection.close();
            process.exit(0);
        } catch (error) {
            process.stderr.write(`Error cerrando Agenda worker: ${(error as Error).stack || error}\n`);
            process.exit(1);
        }
    };
    process.on('SIGINT', () => { shutdown('SIGINT'); });
    process.on('SIGTERM', () => { shutdown('SIGTERM'); });
}

main().catch(error => {
    process.stderr.write(`Error iniciando Agenda worker: ${(error && error.stack) || error}\n`);
    process.exit(1);
});
