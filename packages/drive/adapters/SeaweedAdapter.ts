import { IAdapter } from './IAdapter.interface';
import { PassThrough } from 'stream';

export class SeaweedAdapter implements IAdapter {
    public name = 'seaweed-adapter';
    private seaweedfs;

    constructor({ server, port }) {
        const weedClient = require('node-seaweedfs');
        this.seaweedfs = new weedClient({ server, port });
    }

    write(stream: NodeJS.WriteStream): Promise<string> {
        return this.seaweedfs.write(stream, { headers: { 'transfer-encoding': 'chunked' } }).then((fileInfo) => {
            return fileInfo.fid;
        });
    }

    read(uuid: string): Promise<NodeJS.ReadableStream> {
        return new Promise((resolve, reject) => {
            const input = new PassThrough();
            // node-seaweedfs emite en el stream y también rechaza la promesa.
            input.once('error', reject);
            this.seaweedfs.read(uuid, input).then(() => {
                input.removeListener('error', reject);
                resolve(input);
            }, reject);
        });
    }

    delete(uuid: string): Promise<void> {
        return this.seaweedfs.remove(uuid);
    }
}
