import { runManualAction } from '../manual';

function flushPromises(): Promise<void> {
    return new Promise(resolve => setImmediate(resolve));
}

function makeOptions(action: any) {
    const exit = jest.fn();
    const logError = jest.fn();
    const loadAction = jest.fn(() => action);
    return { exit, logError, loadAction };
}

describe('jobs/manual contrato dual callback/promesa', () => {
    it('finaliza con código 0 cuando el handler llama done()', () => {
        const options = makeOptions((done: any) => {
            done();
        });
        runManualAction('./jobs/testJob', options);
        expect(options.exit).toHaveBeenCalledTimes(1);
        expect(options.exit).toHaveBeenCalledWith(0);
        expect(options.logError).not.toHaveBeenCalled();
    });

    it('espera y finaliza con código 0 cuando el handler devuelve una promesa resuelta', async () => {
        const options = makeOptions(() => Promise.resolve());
        runManualAction('./jobs/testJob', options);
        expect(options.exit).not.toHaveBeenCalled();
        await flushPromises();
        expect(options.exit).toHaveBeenCalledTimes(1);
        expect(options.exit).toHaveBeenCalledWith(0);
        expect(options.logError).not.toHaveBeenCalled();
    });

    it('finaliza con código 1 y reporta el error cuando done recibe un error', () => {
        const error = new Error('fallo por callback');
        const options = makeOptions((done: any) => {
            done(error);
        });
        runManualAction('./jobs/testJob', options);
        expect(options.exit).toHaveBeenCalledTimes(1);
        expect(options.exit).toHaveBeenCalledWith(1);
        expect(options.logError).toHaveBeenCalledWith(error);
    });

    it('finaliza con código 1 cuando el handler devuelve una promesa rechazada', async () => {
        const error = new Error('fallo por promesa');
        const options = makeOptions(() => Promise.reject(error));
        runManualAction('./jobs/testJob', options);
        await flushPromises();
        expect(options.exit).toHaveBeenCalledTimes(1);
        expect(options.exit).toHaveBeenCalledWith(1);
        expect(options.logError).toHaveBeenCalledWith(error);
    });

    it('finaliza con código 1 cuando el handler lanza un error síncrono', () => {
        const error = new Error('fallo síncrono');
        const options = makeOptions(() => {
            throw error;
        });
        runManualAction('./jobs/testJob', options);
        expect(options.exit).toHaveBeenCalledTimes(1);
        expect(options.exit).toHaveBeenCalledWith(1);
        expect(options.logError).toHaveBeenCalledWith(error);
    });

    it('ignora una segunda finalización si el handler llama done más de una vez', () => {
        const options = makeOptions((done: any) => {
            done();
            done(new Error('tarde'));
            done();
        });
        runManualAction('./jobs/testJob', options);
        expect(options.exit).toHaveBeenCalledTimes(1);
        expect(options.exit).toHaveBeenCalledWith(0);
        expect(options.logError).not.toHaveBeenCalled();
    });

    it('ignora la resolución de la promesa si el handler ya llamó done', async () => {
        const options = makeOptions((done: any) => {
            done();
            return Promise.resolve();
        });
        runManualAction('./jobs/testJob', options);
        await flushPromises();
        expect(options.exit).toHaveBeenCalledTimes(1);
        expect(options.exit).toHaveBeenCalledWith(0);
    });

    it('finaliza con código 1 si la acción no exporta una función ejecutable', () => {
        const options = makeOptions({ noEsFuncion: true });
        runManualAction('./jobs/helper', options);
        expect(options.exit).toHaveBeenCalledTimes(1);
        expect(options.exit).toHaveBeenCalledWith(1);
        expect(options.logError).toHaveBeenCalledWith(expect.objectContaining({
            message: expect.stringContaining('no exporta una función ejecutable'),
        }));
    });
});
