const http = require('http');

export function createTestClient(app: any) {
    let server: any = null;
    let serverPromise: Promise<any> | null = null;

    const ensureServer = async (): Promise<any> => {
        if (server) {
            return server;
        }
        if (!serverPromise) {
            serverPromise = new Promise(resolve => {
                server = app.listen(0, '127.0.0.1', () => resolve(server));
            });
        }
        return serverPromise;
    };

    const perform = async (method: string, path: string, headers: Record<string, any>, payload: any) => {
        const currentServer = await ensureServer();
        const port = currentServer.address().port;
        const requestHeaders: Record<string, any> = { ...headers };
        let body: string | undefined;
        if (payload !== undefined) {
            body = typeof payload === 'string' ? payload : JSON.stringify(payload);
            if (!requestHeaders['Content-Type'] && !requestHeaders['content-type']) {
                requestHeaders['Content-Type'] = 'application/json';
            }
            requestHeaders['Content-Length'] = Buffer.byteLength(body);
        }
        return new Promise((resolve, reject) => {
            const req = http.request({
                hostname: '127.0.0.1',
                port,
                path,
                method,
                headers: requestHeaders,
                agent: false,
            }, res => {
                const chunks: Buffer[] = [];
                res.on('data', (chunk: Buffer) => chunks.push(chunk));
                res.on('end', () => {
                    const text = Buffer.concat(chunks).toString('utf-8');
                    let parsed: any = text;
                    const contentType = String(res.headers['content-type'] || '');
                    if (contentType.includes('json')) {
                        try {
                            parsed = text.length ? JSON.parse(text) : undefined;
                        } catch (error) {
                            parsed = text;
                        }
                    }
                    resolve({
                        status: res.statusCode,
                        headers: res.headers,
                        text,
                        body: parsed,
                    });
                });
            });
            req.on('error', reject);
            if (body !== undefined) {
                req.write(body);
            }
            req.end();
        });
    };

    const make = (method: string, path: string) => {
        const headers: Record<string, any> = {};
        let payload: any;
        const req: any = {
            set(name: string, value: any) {
                headers[name] = value;
                return req;
            },
            send(value: any) {
                payload = value;
                return req;
            },
            then(onFulfilled: any, onRejected: any) {
                return perform(method, path, headers, payload).then(onFulfilled, onRejected);
            },
        };
        return req;
    };

    return {
        get: (path: string) => make('GET', path),
        post: (path: string) => make('POST', path),
        put: (path: string) => make('PUT', path),
        patch: (path: string) => make('PATCH', path),
        delete: (path: string) => make('DELETE', path),
        close: async () => {
            if (server) {
                const current = server;
                server = null;
                serverPromise = null;
                await new Promise<void>(resolve => current.close(() => resolve()));
            }
        },
    };
}
