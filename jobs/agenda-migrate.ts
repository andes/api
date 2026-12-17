import { buildCatalogReport } from './agenda/catalog';
import { resolveAgendaMongoUri } from './agenda/agenda-runtime';
import { JobConfigRepository } from './agenda/job-config.repository';

const { MongoClient } = require('mongodb');

async function main(): Promise<void> {
    const report = buildCatalogReport();
    const uri = resolveAgendaMongoUri();
    const client = new MongoClient(uri);
    await client.connect();
    try {
        const db = client.db();
        const repository = new JobConfigRepository(db, report.catalog);
        await repository.ensureIndexes();
        const seed = await repository.seedMissing(report.catalog);
        const migration = await repository.migrationReport(report, seed);
        process.stdout.write(`${JSON.stringify(migration, null, 2)}\n`);
    } finally {
        await client.close();
    }
}

main().catch(error => {
    process.stderr.write(`Error ejecutando migración de jobs: ${(error && error.stack) || error}\n`);
    process.exit(1);
});
