const { MongoMemoryServer } = require('mongodb-memory-server-global');

export async function startMongoMemory(): Promise<{ mongod: any; uri: string }> {
    const mongod = await MongoMemoryServer.create({
        instance: { storageEngine: 'wiredTiger' },
    });
    return { mongod, uri: mongod.getUri() };
}

export async function waitFor(
    predicate: () => Promise<boolean> | boolean,
    timeoutMs = 8000,
    intervalMs = 50,
): Promise<void> {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
        if (await predicate()) {
            return;
        }
        await new Promise(resolve => setTimeout(resolve, intervalMs));
    }
    throw new Error(`Condición no cumplida en ${timeoutMs}ms`);
}
