import { PassThrough } from 'stream';
import { SeaweedAdapter } from './SeaweedAdapter';

const mockRead = jest.fn();

jest.mock('node-seaweedfs', () => jest.fn().mockImplementation(() => ({ read: mockRead })));

describe('SeaweedAdapter.read', () => {
    it('propaga un error de conexión sin dejar una promesa rechazada sin manejar', async () => {
        const error = new Error('connect ETIMEDOUT');
        mockRead.mockImplementationOnce((_uuid, stream: PassThrough) =>
            Promise.resolve().then(() => {
                stream.emit('error', error);
                throw error;
            })
        );

        const adapter = new SeaweedAdapter({ server: 'localhost', port: '9333' });
        await expect(adapter.read('archivo')).rejects.toThrow('connect ETIMEDOUT');
    });

    it('devuelve el stream cuando la lectura se inicia correctamente', async () => {
        mockRead.mockImplementationOnce((_uuid, input: PassThrough) => Promise.resolve(input));

        const adapter = new SeaweedAdapter({ server: 'localhost', port: '9333' });
        const stream = await adapter.read('archivo');

        expect(stream).toBeInstanceOf(PassThrough);
    });
});
