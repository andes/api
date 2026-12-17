'use strict';

/**
 * Adaptador CommonJS para dependencias ESM-only de Agenda 6 / Agendash 8.
 * Usa import() dinámico para funcionar en Node 22 tanto en runtime como en Jest
 * (con NODE_OPTIONS=--experimental-vm-modules).
 */

let modulePromise = null;

function loadModules() {
    if (!modulePromise) {
        modulePromise = Promise.all([
            import('agenda'),
            import('@agendajs/mongo-backend'),
            import('agendash'),
        ]).then(([agendaModule, backendModule, agendashModule]) => ({
            Agenda: agendaModule.Agenda,
            MongoBackend: backendModule.MongoBackend,
            AgendashController: agendashModule.AgendashController,
            createExpressMiddleware: agendashModule.createExpressMiddleware,
        }));
    }
    return modulePromise;
}

async function createAgendaConnection(options = {}) {
    const modules = await loadModules();
    const { MongoClient } = require('mongodb');
    if (!options.uri) {
        throw new Error('createAgendaConnection requiere options.uri');
    }
    const client = new MongoClient(options.uri);
    await client.connect();
    const db = options.dbName ? client.db(options.dbName) : client.db();
    const backend = new modules.MongoBackend({
        mongo: db,
        collection: options.collection || 'agendaJobs',
    });
    const agenda = new modules.Agenda({
        backend,
        name: options.name || 'andes-api',
        processEvery: options.processEvery !== undefined ? options.processEvery : 1000,
        maxConcurrency: options.maxConcurrency !== undefined ? options.maxConcurrency : 20,
        defaultConcurrency: options.defaultConcurrency !== undefined ? options.defaultConcurrency : 5,
        defaultLockLifetime: options.defaultLockLifetime !== undefined ? options.defaultLockLifetime : 60000,
        logging: options.logging !== undefined ? options.logging : true,
    });
    await agenda.ready;
    return {
        agenda,
        backend,
        client,
        db,
        close: async () => {
            try {
                if (agenda.isActiveJobProcessor && agenda.isActiveJobProcessor()) {
                    await agenda.stop();
                } else if (backend.disconnect) {
                    await backend.disconnect();
                }
            } finally {
                await client.close();
            }
        },
    };
}

async function createAgendashController(agenda) {
    const modules = await loadModules();
    return new modules.AgendashController(agenda);
}

async function createAgendashMiddleware(agenda) {
    const modules = await loadModules();
    return modules.createExpressMiddleware(agenda);
}

module.exports = {
    createAgendaConnection,
    createAgendashController,
    createAgendashMiddleware,
};
