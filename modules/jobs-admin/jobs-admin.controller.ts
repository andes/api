import { Request, Response, NextFunction } from 'express';
import { AgendaAdminService } from '../../jobs/agenda/agenda-admin.service';
import { JobConfigInput } from '../../jobs/agenda/job-config.repository';
import { recordJobAudit } from '../../jobs/agenda/jobs-audit';
import { sanitizeAgendashResponse, sanitizeJobData } from './jobs-admin.sanitize';
import {
    AGENDA_SESSION_COOKIE,
    authenticateAgendaUser,
    buildSessionFromToken,
    clearAgendaSessionCookie,
    getCookie,
    recordLoginFailure,
    resetLoginAttempts,
    revokeAgendaToken,
    setAgendaSessionCookie,
    switchAgendaOrganization,
} from './jobs-admin.session';

const LOGIN_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Administración de Jobs - ANDES</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #f4f6f8; color: #1f2933; margin: 0; }
    main { max-width: 380px; margin: 10vh auto; background: #fff; padding: 28px; border-radius: 10px; box-shadow: 0 4px 16px rgba(0,0,0,.08); }
    h1 { font-size: 1.25rem; margin: 0 0 16px; }
    label { display: block; font-size: .9rem; margin: 12px 0 4px; }
    input, select { width: 100%; box-sizing: border-box; padding: 9px 10px; border: 1px solid #cbd2d9; border-radius: 6px; font-size: 1rem; }
    button { margin-top: 18px; width: 100%; padding: 10px; border: 0; border-radius: 6px; background: #1f6feb; color: #fff; font-size: 1rem; cursor: pointer; }
    .error { background: #ffebe9; color: #a40e26; padding: 8px 10px; border-radius: 6px; margin-bottom: 10px; font-size: .9rem; display: none; }
  </style>
</head>
<body>
  <main>
    <h1>Administración de Jobs</h1>
    <div id="error" class="error"></div>
    <form id="login-form">
      <label for="usuario">Usuario o documento</label>
      <input id="usuario" name="usuario" autocomplete="username" required />
      <label for="password">Contraseña</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required />
      <div id="org-container" style="display:none">
        <label for="organizacion">Organización</label>
        <select id="organizacion" name="organizacion"></select>
      </div>
      <button type="submit">Ingresar</button>
    </form>
  </main>
  <script>
    const form = document.getElementById('login-form');
    const errorBox = document.getElementById('error');
    const orgContainer = document.getElementById('org-container');
    const orgSelect = document.getElementById('organizacion');
    function showError(message) {
      errorBox.textContent = message;
      errorBox.style.display = 'block';
    }
    function submitLogin(payload) {
      fetch('/agenda/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(async response => {
        const body = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(body.message || 'No se pudo iniciar sesión');
        }
        const data = body.data || {};
        if (data.requiresOrganization) {
          orgSelect.innerHTML = '';
          (data.organizations || []).forEach(org => {
            const option = document.createElement('option');
            option.value = org._id;
            option.textContent = org.nombre;
            orgSelect.appendChild(option);
          });
          orgContainer.style.display = 'block';
          return;
        }
        window.location.href = '/agenda/';
      }).catch(error => showError(error.message));
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      errorBox.style.display = 'none';
      const payload = {
        usuario: document.getElementById('usuario').value,
        password: document.getElementById('password').value
      };
      const orgValue = orgSelect.value;
      if (orgContainer.style.display !== 'none' && orgValue) {
        payload.organizacion = orgValue;
      }
      submitLogin(payload);
    });
  </script>
</body>
</html>`;

function getActorUsername(req: Request): string | undefined {
    const user = (req as any).user;
    if (!user || !user.usuario) {
        return undefined;
    }
    const value = user.usuario.username || user.usuario.documento || user.usuario.usuario;
    return value !== undefined && value !== null ? String(value) : undefined;
}

function getOrganizationForAudit(req: Request): any {
    const user = (req as any).user;
    return user && user.organizacion ? user.organizacion : undefined;
}

export class JobsAdminController {
    constructor(private readonly adminService: AgendaAdminService) {}

    showLogin = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (typeof req.query.token === 'string' && req.query.token.length > 0) {
                const session = await buildSessionFromToken(req.query.token);
                if (session) {
                    setAgendaSessionCookie(res, session.token);
                    res.redirect(302, '/agenda/');
                    return;
                }
            }
            res.type('html').send(LOGIN_HTML);
        } catch (error) {
            next(error);
        }
    };

    login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const usuario = req.body ? (req.body.usuario !== undefined ? req.body.usuario : req.body.identifier) : undefined;
        const password = req.body ? req.body.password : undefined;
        const organizacion = req.body ? req.body.organizacion : undefined;

        if (!usuario || !password) {
            return next(400);
        }

        try {
            const outcome = await authenticateAgendaUser(usuario, String(password), organizacion);
            if (outcome.status === 'invalid') {
                recordLoginFailure(req);
                return next(401);
            }
            if (outcome.status === 'requiresOrganization') {
                res.status(200).json({
                    status: 'success',
                    data: {
                        requiresOrganization: true,
                        organizations: outcome.organizations,
                    },
                });
                return;
            }
            resetLoginAttempts(req);
            const session = outcome.session;
            setAgendaSessionCookie(res, session.token);
            res.status(200).json({
                status: 'success',
                data: {
                    authenticated: true,
                    user: session.user.usuario,
                    organizacion: session.user.organizacion,
                },
            });
        } catch (error) {
            next(error);
        }
    };

    logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            revokeAgendaToken(getCookie(req, AGENDA_SESSION_COOKIE));
            clearAgendaSessionCookie(res);
            res.status(200).json({ status: 'success', data: { message: 'Sesión cerrada' } });
        } catch (error) {
            next(error);
        }
    };

    switchOrganization = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const currentUser = (req as any).user;
            const username = currentUser && currentUser.usuario
                ? (currentUser.usuario.username || currentUser.usuario.documento || currentUser.usuario.id)
                : undefined;
            const organizacion = req.body ? req.body.organizacion : undefined;
            const session = await switchAgendaOrganization(username, organizacion);
            if (!session) {
                return next(403);
            }
            revokeAgendaToken(getCookie(req, AGENDA_SESSION_COOKIE));
            setAgendaSessionCookie(res, session.token);
            res.status(200).json({
                status: 'success',
                data: {
                    organizacion: session.user.organizacion,
                    permisos: session.user.permisos,
                },
            });
        } catch (error) {
            next(error);
        }
    };

    listConfigs = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const configs = await this.adminService.listConfigs();
            const migration = await this.adminService.getMigrationReport();
            res.status(200).json({ status: 'success', data: { configs, migration } });
        } catch (error) {
            next(error);
        }
    };

    getConfig = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const config = await this.adminService.getConfig(req.params.name);
            res.status(200).json({ status: 'success', data: config });
        } catch (error) {
            next(error);
        }
    };

    updateConfig = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const name = req.params.name;
        try {
            const input = (req.body || {}) as JobConfigInput;
            const result = await this.adminService.updateConfig(name, input, getActorUsername(req));
            await recordJobAudit({
                action: 'job.admin.update_config',
                result: 'success',
                job: name,
                req,
                data: { before: result.before, after: result.after },
            });
            res.status(200).json({ status: 'success', data: result.after });
        } catch (error) {
            await recordJobAudit({
                action: 'job.admin.update_config',
                result: 'failure',
                job: name,
                req,
                data: { input: sanitizeJobData(req.body), organizacion: getOrganizationForAudit(req) },
                error,
            });
            next(error);
        }
    };

    runNow = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const name = req.body && typeof req.body.name === 'string' ? req.body.name : '';
        try {
            if (!name) {
                return next(400);
            }
            const result = await this.adminService.runNow(name);
            await recordJobAudit({
                action: 'job.admin.run',
                result: 'success',
                job: name,
                req,
                data: { jobId: result.id, organizacion: getOrganizationForAudit(req) },
            });
            res.status(200).json({ status: 'success', data: result });
        } catch (error) {
            await recordJobAudit({
                action: 'job.admin.run',
                result: 'failure',
                job: name || undefined,
                req,
                data: { organizacion: getOrganizationForAudit(req) },
                error,
            });
            next(error);
        }
    };

    getJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.adminService.initialize();
            const query = req.query as Record<string, any>;
            const result = await this.adminService.getController().getJobs({
                name: query.job,
                state: query.state,
                search: query.q,
                property: query.property,
                isObjectId: query.isObjectId,
                skip: query.skip ? parseInt(query.skip, 10) : 0,
                limit: query.limit ? parseInt(query.limit, 10) : 50,
                sortBy: query.sortBy,
                sortDir: query.sortDir,
            });
            res.json(sanitizeAgendashResponse(result));
        } catch (error) {
            next(error);
        }
    };

    getStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.adminService.initialize();
            const result = await this.adminService.getController().getStats(req.query.fullDetails === 'true');
            res.json(result);
        } catch (error) {
            next(error);
        }
    };

    getLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.adminService.initialize();
            const query = req.query as Record<string, any>;
            const result = await this.adminService.getController().getLogs({
                jobId: query.jobId,
                jobName: query.jobName,
                level: query.level,
                event: query.event,
                from: query.from,
                to: query.to,
                limit: query.limit ? parseInt(query.limit, 10) : 50,
                offset: query.offset ? parseInt(query.offset, 10) : 0,
                sort: query.sort || 'desc',
            });
            res.json(sanitizeAgendashResponse(result));
        } catch (error) {
            next(error);
        }
    };

    createJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const jobName = req.body && typeof req.body.jobName === 'string' ? req.body.jobName : undefined;
        try {
            await this.adminService.initialize();
            const result = await this.adminService.getController().createJob(req.body || {});
            await recordJobAudit({
                action: 'job.admin.create',
                result: 'success',
                job: jobName,
                req,
                data: {
                    jobSchedule: req.body ? req.body.jobSchedule : undefined,
                    jobRepeatEvery: req.body ? req.body.jobRepeatEvery : undefined,
                    jobData: req.body ? req.body.jobData : undefined,
                },
            });
            res.json(result);
        } catch (error) {
            await recordJobAudit({
                action: 'job.admin.create',
                result: 'failure',
                job: jobName,
                req,
                data: { jobData: req.body ? req.body.jobData : undefined },
                error,
            });
            next(error);
        }
    };

    requeueJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleAgendashMutation(req, res, next, 'job.admin.requeue',
            (ids: string[]) => this.adminService.getController().requeueJobs(ids));
    };

    retryJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleAgendashMutation(req, res, next, 'job.admin.retry',
            (ids: string[]) => this.adminService.getController().retryJobs(ids));
    };

    deleteJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleAgendashMutation(req, res, next, 'job.admin.delete',
            (ids: string[]) => this.adminService.getController().deleteJobs(ids));
    };

    pauseJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleAgendashMutation(req, res, next, 'job.admin.pause',
            (ids: string[]) => this.adminService.getController().pauseJobs(ids));
    };

    resumeJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        await this.handleAgendashMutation(req, res, next, 'job.admin.resume',
            (ids: string[]) => this.adminService.getController().resumeJobs(ids));
    };

    private async handleAgendashMutation(
        req: Request,
        res: Response,
        next: NextFunction,
        action: string,
        execute: (ids: string[]) => Promise<any>,
    ): Promise<void> {
        const rawIds = req.body && Array.isArray(req.body.jobIds) ? req.body.jobIds : [];
        const jobIds = rawIds.map((id: any) => String(id));
        let affectedNames: string[] = [];
        try {
            await this.adminService.initialize();
            if (jobIds.length > 0) {
                const { jobs } = await this.adminService.getAgenda().queryJobs({ ids: jobIds });
                affectedNames = jobs.map((job: any) => job.name).filter(Boolean);
            }
            const result = await execute(jobIds);
            await recordJobAudit({
                action,
                result: 'success',
                job: affectedNames.join(',') || undefined,
                jobIds,
                req,
                data: { result },
            });
            res.json(result);
        } catch (error) {
            await recordJobAudit({
                action,
                result: 'failure',
                job: affectedNames.join(',') || undefined,
                jobIds,
                req,
                error,
            });
            next(error);
        }
    }
}
