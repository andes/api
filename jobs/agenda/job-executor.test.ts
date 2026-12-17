import { EventEmitter } from 'events';
import { buildCatalogReport } from './catalog';
import { createJobHandler } from './job-executor';
import { waitFor } from './test-utils';

function makeFakeChild(): any {
    const child: any = new EventEmitter();
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();
    child.kill = jest.fn(() => {
        child.killed = true;
        return true;
    });
    return child;
}

describe('Wrapper de ejecución de jobs ANDES', () => {
    const definition = buildCatalogReport({
        jobs: [{ when: '*/5 * * * * *', action: './jobs/roboSenderJob' }],
    }).catalog[0];

    function makeConfig(overrides: any = {}) {
        return {
            name: 'roboSenderJob',
            enabled: true,
            cron: '*/5 * * * * *',
            timezone: 'UTC',
            action: './jobs/roboSenderJob',
            timeoutMs: 5000,
            concurrency: false,
            createdAt: new Date(),
            updatedAt: new Date(),
            ...overrides,
        };
    }

    it('ejecuta jobs/manual.js con el action configurado y resuelve si el hijo termina en 0', async () => {
        const child = makeFakeChild();
        const spawn = jest.fn(() => child);
        const repository: any = { findByName: jest.fn().mockResolvedValue(makeConfig()) };
        const handler = createJobHandler(definition, repository, new Map(), {
            spawn,
            projectRoot: '/tmp/project',
            nodePath: '/usr/bin/node',
        });

        const promise = handler({ attrs: { data: { manual: true } } });
        await waitFor(() => spawn.mock.calls.length > 0);
        expect(spawn).toHaveBeenCalledWith(
            '/usr/bin/node',
            ['jobs/manual.js', './jobs/roboSenderJob'],
            expect.objectContaining({ cwd: '/tmp/project', env: process.env }),
        );
        child.emit('close', 0, null);
        await expect(promise).resolves.toBeUndefined();
    });

    it('rechaza con el motivo cuando el proceso hijo termina con error', async () => {
        const child = makeFakeChild();
        const spawn = jest.fn(() => child);
        const repository: any = { findByName: jest.fn().mockResolvedValue(makeConfig()) };
        const handler = createJobHandler(definition, repository, new Map(), { spawn });

        const promise = handler({ attrs: { data: { manual: true } } });
        await waitFor(() => spawn.mock.calls.length > 0);
        child.stderr.emit('data', Buffer.from('[jobs] Error ejecutando ./jobs/roboSenderJob: fallo de prueba\n'));
        child.emit('close', 1, null);
        await expect(promise).rejects.toThrow(/código 1.*fallo de prueba/);
    });

    it('aplica timeout y envía kill al proceso hijo', async () => {
        const child = makeFakeChild();
        const spawn = jest.fn(() => child);
        const repository: any = { findByName: jest.fn().mockResolvedValue(makeConfig({ timeoutMs: 30 })) };
        const handler = createJobHandler(definition, repository, new Map(), { spawn });

        const promise = handler({ attrs: { data: { manual: true } } });
        const outcome = promise.then(() => null, (failure: Error) => failure);
        await waitFor(() => spawn.mock.calls.length > 0);
        const timeoutError = await outcome;
        expect(timeoutError).toBeInstanceOf(Error);
        expect((timeoutError as Error).message).toMatch(/timeout de 30ms/);
        expect(child.kill).toHaveBeenCalledWith('SIGTERM');
        child.emit('close', null, 'SIGTERM');
    });

    it('no inicia otra instancia simultánea si la concurrencia es falsa/1', async () => {
        const child = makeFakeChild();
        const spawn = jest.fn(() => child);
        const repository: any = { findByName: jest.fn().mockResolvedValue(makeConfig()) };
        const handler = createJobHandler(definition, repository, new Map(), { spawn });

        const first = handler({ attrs: { data: { manual: true } } });
        await waitFor(() => spawn.mock.calls.length > 0);
        await expect(handler({ attrs: { data: { manual: true } } }))
            .rejects.toThrow(/ya está en ejecución/);
        expect(spawn).toHaveBeenCalledTimes(1);
        child.emit('close', 0, null);
        await first;
    });

    it('permite concurrencia cuando la config es booleana true o numérica', async () => {
        const firstChild = makeFakeChild();
        const secondChild = makeFakeChild();
        const spawn = jest.fn()
            .mockReturnValueOnce(firstChild)
            .mockReturnValueOnce(secondChild);
        const repository: any = { findByName: jest.fn().mockResolvedValue(makeConfig({ concurrency: true })) };
        const handler = createJobHandler(definition, repository, new Map(), { spawn });

        const first = handler({ attrs: { data: { manual: true } } });
        const second = handler({ attrs: { data: { manual: true } } });
        await waitFor(() => spawn.mock.calls.length === 2);
        firstChild.emit('close', 0, null);
        secondChild.emit('close', 0, null);
        await Promise.all([first, second]);
    });

    it('no ejecuta recurrente deshabilitado pero sí permite ejecución manual', async () => {
        const child = makeFakeChild();
        const spawn = jest.fn(() => child);
        const repository: any = { findByName: jest.fn().mockResolvedValue(makeConfig({ enabled: false })) };
        const handler = createJobHandler(definition, repository, new Map(), { spawn });

        await handler({ attrs: { data: { manual: false } } });
        expect(spawn).not.toHaveBeenCalled();

        const manual = handler({ attrs: { data: { manual: true } } });
        await waitFor(() => spawn.mock.calls.length > 0);
        expect(spawn).toHaveBeenCalledTimes(1);
        child.emit('close', 0, null);
        await manual;
    });
});
