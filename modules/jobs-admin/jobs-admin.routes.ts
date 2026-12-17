import { Router, Request, Response, NextFunction } from 'express';
import * as bodyParser from 'body-parser';
import { agendaAdminService, AgendaAdminService } from '../../jobs/agenda/agenda-admin.service';
import { jobsAdminController, JobsAdminController } from './index';
import {
    checkAgendaSession,
    checkLoginRateLimit,
    requireJobPermission,
    validateCsrf,
} from './jobs-admin.session';

export function createJobsAdminRouter(
    controller: JobsAdminController = jobsAdminController,
    adminService: AgendaAdminService = agendaAdminService,
): Router {
    const router = Router();

    router.use(bodyParser.json({ limit: '1mb' }));
    router.use(bodyParser.urlencoded({ extended: false }));

    router.get('/login', controller.showLogin);
    router.post('/auth/login', checkLoginRateLimit, controller.login);
    router.post('/auth/logout', checkAgendaSession, validateCsrf, controller.logout);
    router.post('/auth/organizacion', checkAgendaSession, validateCsrf, controller.switchOrganization);

    router.use(checkAgendaSession);
    router.use(validateCsrf);
    router.use(requireJobPermission('read'));

    router.get('/api/config', controller.listConfigs);
    router.get('/api/config/:name', controller.getConfig);
    router.put(
        '/api/config/:name',
        requireJobPermission('write'),
        controller.updateConfig,
    );
    router.post(
        '/api/jobs/run-now',
        requireJobPermission('write'),
        controller.runNow,
    );

    router.get('/api', controller.getJobs);
    router.get('/api/stats', controller.getStats);
    router.get('/api/logs', controller.getLogs);
    router.post(
        '/api/jobs/create',
        requireJobPermission('write'),
        controller.createJob,
    );
    router.post(
        '/api/jobs/requeue',
        requireJobPermission('write'),
        controller.requeueJobs,
    );
    router.post(
        '/api/jobs/retry',
        requireJobPermission('write'),
        controller.retryJobs,
    );
    router.post(
        '/api/jobs/delete',
        requireJobPermission('write'),
        controller.deleteJobs,
    );
    router.post(
        '/api/jobs/pause',
        requireJobPermission('write'),
        controller.pauseJobs,
    );
    router.post(
        '/api/jobs/resume',
        requireJobPermission('write'),
        controller.resumeJobs,
    );

    // Bloquea mutaciones no mapeadas antes de delegar en Agendash (evita bypass de auditoría).
    router.use('/api', (req: Request, _res: Response, next: NextFunction) => {
        const method = (req.method || 'GET').toUpperCase();
        if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
            return next();
        }
        return next(404);
    });

    router.get('/', (req: Request, res: Response, next: NextFunction) => {
        const path = (req.originalUrl || req.url || '').split('?')[0];
        if (!path.endsWith('/')) {
            res.redirect(302, '/agenda/');
            return;
        }
        next();
    });

    router.use((req: Request, res: Response, next: NextFunction) => {
        adminService.initialize()
            .then(() => {
                const middleware = adminService.getAgendashMiddleware();
                middleware(req, res, next);
            })
            .catch(next);
    });

    return router;
}

export const JobsAdminRouter = createJobsAdminRouter();
export default JobsAdminRouter;
