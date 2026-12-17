import * as express from 'express';
import * as HttpStatus from 'http-status-codes';
import { Connections } from '../../connections';
import { agendaAdminService } from '../../jobs/agenda/agenda-admin.service';
import { JobsAdminController } from './jobs-admin.controller';
import { createJobsAdminRouter } from './jobs-admin.routes';

export interface StandaloneJobsAdminServerOptions {
    port?: number;
    host?: string;
    initializeConnections?: boolean;
}

export interface StandaloneJobsAdminServer {
    server: any;
    port: number;
    url: string;
    close: () => Promise<void>;
}

export function createStandaloneJobsAdminApp(): express.Express {
    const app = express();
    const controller = new JobsAdminController(agendaAdminService);
    app.use('/agenda', createJobsAdminRouter(controller, agendaAdminService));

    app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
        if (!err) {
            return next();
        }
        let error: Error;
        if (!isNaN(err)) {
            error = new Error(HttpStatus.getStatusText(err));
            (error as any).status = err;
        } else if (typeof err === 'string') {
            error = new Error(err);
            (error as any).status = 400;
        } else {
            error = err;
            if (!(error as any).status) {
                (error as any).status = 500;
            }
        }
        if ((res as any).headersSent) {
            return next(error);
        }
        return res.status((error as any).status).json({
            message: error.message,
            error: app.get('env') === 'development' ? error : null,
        });
    });
    return app;
}

export async function startStandaloneJobsAdminServer(
    options: StandaloneJobsAdminServerOptions = {},
): Promise<StandaloneJobsAdminServer> {
    if (options.initializeConnections !== false) {
        Connections.initialize();
    }
    await agendaAdminService.initialize();

    const port = options.port !== undefined
        ? options.port
        : (parseInt(process.env.AGENDA_ADMIN_PORT || '3003', 10) || 3003);
    const host = options.host || process.env.AGENDA_ADMIN_HOST || undefined;
    const app = createStandaloneJobsAdminApp();

    const server = await new Promise<any>((resolve, reject) => {
        const httpServer = host
            ? app.listen(port, host, () => resolve(httpServer))
            : app.listen(port, () => resolve(httpServer));
        httpServer.once('error', reject);
    });
    const address = server.address();
    const actualPort = address && typeof address === 'object' ? address.port : port;
    const displayHost = host || 'localhost';

    return {
        server,
        port: actualPort,
        url: `http://${displayHost}:${actualPort}/agenda/`,
        close: async () => {
            await new Promise<void>((resolve, reject) => {
                try {
                    if (typeof server.closeAllConnections === 'function') {
                        server.closeAllConnections();
                    }
                    server.close((error: Error | undefined) => {
                        if (error) {
                            reject(error);
                        } else {
                            resolve();
                        }
                    });
                } catch (error) {
                    reject(error);
                }
            });
            await agendaAdminService.close();
        },
    };
}
