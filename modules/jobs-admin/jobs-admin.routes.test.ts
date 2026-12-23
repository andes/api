import * as express from 'express';
import * as path from 'path';
import * as mongoose from 'mongoose';
import { AuthUsers } from '../../auth/schemas/authUsers';
import { JobsAdminController } from './jobs-admin.controller';
import { createJobsAdminRouter } from './jobs-admin.routes';
import { setJobAuditLogger } from '../../jobs/agenda/jobs-audit';
import { Auth } from '../../auth/auth.class';
import { resetLoginRateLimiter, resetRevokedAgendaTokens } from './jobs-admin.session';
import { startMongoMemory } from '../../jobs/agenda/test-utils';

import { createTestClient } from '../../jobs/agenda/test-http';
const sha1Hash = require('sha1');

jest.setTimeout(40000);

const HOST = 'localhost:3002';
const ORIGIN = `http://${HOST}`;
const projectRoot = path.resolve(__dirname, '../..');

function defaultConfig() {
    return {
        name: 'roboSenderJob',
        action: './jobs/roboSenderJob',
        description: 'Job de prueba',
        enabled: true,
        cron: '*/5 * * * * *',
        timezone: 'America/Argentina/Buenos_Aires',
        timeoutMs: 600000,
        concurrency: false,
        supportsTimeout: true,
        supportsConcurrency: true,
        defaults: {
            cron: '*/5 * * * * *',
            timezone: 'America/Argentina/Buenos_Aires',
            timeoutMs: 600000,
            concurrency: false,
        },
        updatedAt: new Date(),
    };
}

class FakeAdminService {
    configs: any[] = [defaultConfig()];
    jobs: Map<string, any> = new Map();
    agendashMiddleware: any;
    controller: any;

    constructor() {
        this.agendashMiddleware = express.static(path.join(projectRoot, 'node_modules/agendash/public'));
        this.controller = {
            getJobs: jest.fn(async () => {
                const jobs = Array.from(this.jobs.values()).map(job => ({
                    job: { _id: job._id, name: job.name, data: job.data },
                }));
                return {
                    overview: [{ displayName: 'All Jobs', total: jobs.length }],
                    jobs,
                    total: jobs.length,
                    totalPages: 1,
                };
            }),
            getStats: jest.fn(async () => ({ running: 0 })),
            getLogs: jest.fn(async () => ({ entries: [], total: 0, loggingEnabled: true })),
            createJob: jest.fn(async () => ({ created: true })),
            requeueJobs: jest.fn(async () => ({ requeuedCount: 1 })),
            retryJobs: jest.fn(async () => ({ retriedCount: 1 })),
            deleteJobs: jest.fn(async (ids: string[]) => {
                let deletedCount = 0;
                ids.forEach(id => {
                    if (this.jobs.delete(id)) {
                        deletedCount++;
                    }
                });
                return { deleted: deletedCount > 0, deletedCount };
            }),
            pauseJobs: jest.fn(async () => ({ pausedCount: 1 })),
            resumeJobs: jest.fn(async () => ({ resumedCount: 1 })),
        };
    }

    async initialize(): Promise<void> {
        return;
    }

    getAgendashMiddleware(): any {
        return this.agendashMiddleware;
    }

    getController(): any {
        return this.controller;
    }

    getAgenda(): any {
        return {
            queryJobs: async ({ ids }: { ids: string[] }) => ({
                jobs: ids.map(id => this.jobs.get(String(id))).filter(Boolean),
            }),
        };
    }

    async listConfigs(): Promise<any[]> {
        return this.configs;
    }

    async getConfig(name: string): Promise<any> {
        const config = this.configs.find(item => item.name === name);
        if (!config) {
            const error: any = new Error('No encontrado');
            error.status = 404;
            throw error;
        }
        return config;
    }

    async updateConfig(name: string, input: any, updatedBy?: string): Promise<any> {
        const current = this.configs.find(item => item.name === name);
        if (!current) {
            const error: any = new Error('No encontrado');
            error.status = 404;
            throw error;
        }
        if (input.cron && /mal|inválido/i.test(input.cron)) {
            const error: any = new Error('Expresión cron inválida');
            error.status = 422;
            error.code = 'VALIDATION_ERROR';
            throw error;
        }
        const before = { ...current };
        Object.assign(current, input, { updatedBy, updatedAt: new Date() });
        return { before, after: { ...current } };
    }

    async runNow(name: string): Promise<any> {
        const id = `manual-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const job = {
            _id: id,
            name,
            type: 'normal',
            data: { manual: true },
            nextRunAt: new Date(),
        };
        this.jobs.set(id, job);
        return { id, name, type: 'normal', nextRunAt: job.nextRunAt };
    }

    async getMigrationReport(): Promise<any> {
        return {
            configured: 1,
            migrated: [{ name: 'roboSenderJob', action: './jobs/roboSenderJob', cron: '*/5 * * * * *', timeoutMs: 600000, concurrency: false }],
            omitted: [],
            seeded: [],
        };
    }
}

let fakeService: FakeAdminService;
let app: express.Express;
let mongod: any;
let httpClient: any;
function request(_app: express.Express) { return httpClient; }

function buildApp(service: FakeAdminService): express.Express {
    const controller = new JobsAdminController(service as any);
    const router = createJobsAdminRouter(controller, service as any);
    const testApp = express();
    testApp.use('/agenda', router);
    testApp.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
        if (typeof err === 'number') {
            const labels: Record<number, string> = {
                400: 'Bad Request',
                401: 'Unauthorized',
                403: 'Forbidden',
                404: 'Not Found',
                429: 'Too Many Requests',
            };
            res.status(err).json({ status: 'error', message: labels[err] || 'Error' });
            return;
        }
        const status = (err && err.status) || 500;
        res.status(status).json({
            status: 'error',
            message: (err && err.message) || 'Error interno',
            code: err && err.code,
            details: err && err.details,
        });
    });
    return testApp;
}

function getSessionCookie(res: any): string {
    const raw = res.headers['set-cookie'];
    const cookies = Array.isArray(raw) ? raw : raw ? [String(raw)] : [];
    const header = cookies.find((item: string) => item.startsWith('agenda_session='));
    return header ? header.split(';')[0] : '';
}

function getSessionCookieHeader(res: any): string {
    const raw = res.headers['set-cookie'];
    const cookies = Array.isArray(raw) ? raw : raw ? [String(raw)] : [];
    return cookies.find((item: string) => item.startsWith('agenda_session=')) || '';
}

function withSession(req: any, cookie: string): any {
    return req.set('Host', HOST).set('Cookie', cookie);
}

function withMutation(req: any, cookie: string): any {
    return req.set('Host', HOST).set('Origin', ORIGIN).set('Cookie', cookie);
}

function auditAuthDoc(doc: any, usuario = 12345678): void {
    doc.audit({
        user: {
            usuario: {
                id: String(doc._id || '000000000000000000000001'),
                username: usuario,
                documento: String(usuario),
                nombre: 'Test',
                apellido: 'User',
                nombreCompleto: 'Test User',
            },
            organizacion: { id: '000000000000000000000002', nombre: 'Org Test' },
        },
    });
}

async function createAuthUser(
    organizations: Array<{ _id?: any; nombre: string; permisos: string[]; activo?: boolean }>,
    usuario = 12345678,
    password = 'secreto123',
): Promise<any> {
    const doc = new AuthUsers({
        usuario,
        password: sha1Hash(password),
        activo: true,
        nombre: 'Test',
        apellido: 'User',
        email: `${usuario}@example.com`,
        organizaciones: organizations.map(org => ({
            _id: org._id || new mongoose.Types.ObjectId(),
            nombre: org.nombre,
            permisos: org.permisos,
            activo: org.activo !== false,
            perfiles: [],
            lastLogin: new Date(),
            createdAt: new Date(),
        })),
    } as any);
    auditAuthDoc(doc, usuario);
    return doc.save();
}

async function login(usuario: any, password: string, organizacion?: any): Promise<any> {
    const payload: any = { usuario, password };
    if (organizacion) {
        payload.organizacion = String(organizacion);
    }
    return request(app)
        .post('/agenda/auth/login')
        .set('Host', HOST)
        .send(payload);
}

beforeAll(async () => {
    const started = await startMongoMemory();
    mongod = started.mongod;
    const testUri = started.uri.endsWith('/') ? `${started.uri}andes_test` : `${started.uri}/andes_test`;
    await mongoose.connect(testUri, { useNewUrlParser: true, useUnifiedTopology: true } as any);
});

afterAll(async () => {
    setJobAuditLogger(null);
    await mongoose.disconnect();
    if (mongod) {
        await mongod.stop();
    }
});

beforeEach(async () => {
    fakeService = new FakeAdminService();
    app = buildApp(fakeService);
    httpClient = createTestClient(app);
    await AuthUsers.deleteMany({});
    resetLoginRateLimiter();
    resetRevokedAgendaTokens();
    delete process.env.AGENDA_LOGIN_MAX_ATTEMPTS;
    delete process.env.AGENDA_SESSION_COOKIE_SECURE;
    setJobAuditLogger(null);
});

afterEach(async () => {
    if (httpClient) {
        await httpClient.close();
    }
});

describe('Autenticación y sesión de administración de jobs ANDES', () => {
    it('login válido setea cookie httpOnly/SameSite Strict/Path /agenda y en producción Secure', async () => {
        await createAuthUser([{ nombre: 'Org A', permisos: ['jobs:read', 'jobs:write'] }]);
        const res = await login(12345678, 'secreto123');
        expect(res.status).toBe(200);
        expect(res.body.data.authenticated).toBe(true);
        const header = getSessionCookieHeader(res);
        expect(header).toContain('agenda_session=');
        expect(header).toMatch(/HttpOnly/i);
        expect(header).toMatch(/SameSite=Strict/i);
        expect(header).toMatch(/Path=\/agenda/i);
        expect(header).not.toMatch(/Secure/i);

        const previous = process.env.NODE_ENV;
        process.env.NODE_ENV = 'production';
        try {
            const prodRes = await login(12345678, 'secreto123');
            expect(prodRes.status).toBe(200);
            expect(getSessionCookieHeader(prodRes)).toMatch(/Secure/i);
        } finally {
            process.env.NODE_ENV = previous;
        }
    });

    it('rechaza credenciales inválidas sin cookie', async () => {
        const ldapController = require('../../auth/ldap.controller');
        const spy = jest.spyOn(ldapController, 'checkPassword').mockResolvedValue(null);
        try {
            await createAuthUser([{ nombre: 'Org A', permisos: ['jobs:read'] }]);
            const res = await login(12345678, 'password-incorrecto');
            expect(res.status).toBe(401);
            expect(getSessionCookieHeader(res)).toBe('');
        } finally {
            spy.mockRestore();
        }
    });

    it('permite login de usuario local sin campo activo, igual que el login ANDES', async () => {
        const user = await createAuthUser([{ nombre: 'Org Local', permisos: ['jobs:read', 'jobs:write'] }]);
        await AuthUsers.updateOne({ _id: user._id }, { $unset: { activo: 1 } });
        const res = await login(12345678, 'secreto123');
        expect(res.status).toBe(200);
        expect(getSessionCookieHeader(res)).toContain('agenda_session=');
    });

    it('si el usuario tiene varias organizaciones pide selección antes de crear sesión', async () => {
        const orgA = await createAuthUser([
            { nombre: 'Org A', permisos: ['jobs:read'] },
        ]);
        const secondOrgId = new mongoose.Types.ObjectId();
        orgA.organizaciones.push({
            _id: secondOrgId,
            nombre: 'Org B',
            permisos: ['jobs:write'],
            activo: true,
            perfiles: [],
            lastLogin: new Date(),
            createdAt: new Date(),
        } as any);
        auditAuthDoc(orgA);
        await orgA.save();

        const withoutOrg = await login(12345678, 'secreto123');
        expect(withoutOrg.status).toBe(200);
        expect(withoutOrg.body.data.requiresOrganization).toBe(true);
        expect(withoutOrg.body.data.organizations).toHaveLength(2);
        expect(getSessionCookieHeader(withoutOrg)).toBe('');

        const withOrg = await login(12345678, 'secreto123', secondOrgId);
        expect(withOrg.status).toBe(200);
        expect(getSessionCookieHeader(withOrg)).toContain('agenda_session=');
    });

    it('acepta el token ANDES en query para el enlace de módulo y setea la cookie', async () => {
        const user = await createAuthUser([{ nombre: 'Org A', permisos: ['jobs:read', 'jobs:write'] }]);
        const orgId = user.organizaciones[0]._id;
        const token = Auth.generateUserToken2(String(12345678), orgId);
        const res = await request(app)
            .get(`/agenda/?token=${encodeURIComponent(token)}`)
            .set('Host', HOST)
            .set('Accept', 'text/html');
        expect(res.status).toBe(200);
        expect(getSessionCookieHeader(res)).toContain('agenda_session=');
        expect(res.text).toContain('<title>Agendash</title>');
    });

    it('sin sesión responde 401 en API y redirige al login en la UI', async () => {
        const apiRes = await request(app).get('/agenda/api/config').set('Host', HOST);
        const uiRes = await request(app)
            .get('/agenda/')
            .set('Host', HOST)
            .set('Accept', 'text/html');
        const page = await request(app).get('/agenda/login').set('Host', HOST);
        expect(apiRes.status).toBe(401);
        expect(uiRes.status).toBe(302);
        expect(uiRes.headers.location).toBe('/agenda/login');
        expect(page.status).toBe(200);
        expect(page.text).toContain("fetch('/agenda/auth/login'");
        expect(page.text).not.toMatch(/https?:\/\//);
    });

    it('cookie alterada devuelve 401', async () => {
        const res = await request(app)
            .get('/agenda/api/config')
            .set('Host', HOST)
            .set('Cookie', 'agenda_session=token-invalido');
        expect(res.status).toBe(401);
    });

    it('logout limpia cookie y revoca la sesión anterior', async () => {
        await createAuthUser([{ nombre: 'Org A', permisos: ['jobs:read', 'jobs:write'] }]);
        const loginRes = await login(12345678, 'secreto123');
        const cookie = getSessionCookie(loginRes);
        const logoutRes = await withMutation(request(app).post('/agenda/auth/logout'), cookie);
        expect(logoutRes.status).toBe(200);
        expect(getSessionCookieHeader(logoutRes)).toMatch(/agenda_session=;/);

        const afterLogout = await withSession(request(app).get('/agenda/api/config'), cookie);
        expect(afterLogout.status).toBe(401);
    });

    it('protege mutaciones con CSRF por Origin y acepta Origin válido', async () => {
        await createAuthUser([{ nombre: 'Org A', permisos: ['jobs:read', 'jobs:write'] }]);
        const loginRes = await login(12345678, 'secreto123');
        const cookie = getSessionCookie(loginRes);

        const noOrigin = await request(app)
            .post('/agenda/api/jobs/run-now')
            .set('Host', HOST)
            .set('Cookie', cookie)
            .send({ name: 'roboSenderJob' });
        expect(noOrigin.status).toBe(403);

        const wrongOrigin = await request(app)
            .post('/agenda/api/jobs/run-now')
            .set('Host', HOST)
            .set('Origin', 'http://otro.example')
            .set('Cookie', cookie)
            .send({ name: 'roboSenderJob' });
        expect(wrongOrigin.status).toBe(403);

        const valid = await withMutation(
            request(app).post('/agenda/api/jobs/run-now'),
            cookie,
        ).send({ name: 'roboSenderJob' });
        expect(valid.status).toBe(200);
        expect(valid.body.data.id).toBeTruthy();
    });

    it('limita intentos fallidos de login con 429', async () => {
        process.env.AGENDA_LOGIN_MAX_ATTEMPTS = '3';
        const ldapController = require('../../auth/ldap.controller');
        const spy = jest.spyOn(ldapController, 'checkPassword').mockResolvedValue(null);
        try {
            await createAuthUser([{ nombre: 'Org A', permisos: ['jobs:read'] }]);
            for (let i = 0; i < 3; i++) {
                const res = await login(12345678, 'mal-password');
                expect(res.status).toBe(401);
            }
            const blocked = await login(12345678, 'mal-password');
            expect(blocked.status).toBe(429);
            resetLoginRateLimiter();
            spy.mockRestore();
            const ok = await login(12345678, 'secreto123');
            expect(ok.status).toBe(200);
        } finally {
            spy.mockRestore();
        }
    });
});

describe('RBAC y organización activa en administración de jobs ANDES', () => {
    it('jobs:read permite GET y devuelve 403 en mutaciones', async () => {
        await createAuthUser([{ nombre: 'Org Read', permisos: ['jobs:read'] }]);
        const loginRes = await login(12345678, 'secreto123');
        const cookie = getSessionCookie(loginRes);

        const getRes = await withSession(request(app).get('/agenda/api/config'), cookie);
        expect(getRes.status).toBe(200);
        expect(getRes.body.data.configs).toHaveLength(1);

        const putRes = await withMutation(
            request(app).put('/agenda/api/config/roboSenderJob'),
            cookie,
        ).send({ timeoutMs: 7000 });
        expect(putRes.status).toBe(403);

        const runRes = await withMutation(
            request(app).post('/agenda/api/jobs/run-now'),
            cookie,
        ).send({ name: 'roboSenderJob' });
        expect(runRes.status).toBe(403);
    });

    it('jobs:write habilita mutaciones y lectura', async () => {
        await createAuthUser([{ nombre: 'Org Write', permisos: ['jobs:write'] }]);
        const loginRes = await login(12345678, 'secreto123');
        const cookie = getSessionCookie(loginRes);
        const getRes = await withSession(request(app).get('/agenda/api/config'), cookie);
        expect(getRes.status).toBe(200);
        const putRes = await withMutation(
            request(app).put('/agenda/api/config/roboSenderJob'),
            cookie,
        ).send({ timeoutMs: 7000 });
        expect(putRes.status).toBe(200);
        expect(putRes.body.data.timeoutMs).toBe(7000);
    });

    it('usuario sin permisos de jobs recibe 403 en UI y API', async () => {
        await createAuthUser([{ nombre: 'Org Sin Jobs', permisos: ['mpi:paciente:getbyId'] }]);
        const loginRes = await login(12345678, 'secreto123');
        const cookie = getSessionCookie(loginRes);
        const apiRes = await withSession(request(app).get('/agenda/api/config'), cookie);
        const uiRes = await withSession(request(app).get('/agenda/'), cookie);
        expect(apiRes.status).toBe(403);
        expect(uiRes.status).toBe(403);
    });

    it('cambio de organización recalcula permisos efectivos', async () => {
        const orgA = new mongoose.Types.ObjectId();
        const orgB = new mongoose.Types.ObjectId();
        await createAuthUser([
            { _id: orgA, nombre: 'Org Read', permisos: ['jobs:read'] },
            { _id: orgB, nombre: 'Org Write', permisos: ['jobs:write'] },
        ]);
        const loginRes = await login(12345678, 'secreto123', orgA);
        const firstCookie = getSessionCookie(loginRes);

        const denied = await withMutation(
            request(app).put('/agenda/api/config/roboSenderJob'),
            firstCookie,
        ).send({ timeoutMs: 9000 });
        expect(denied.status).toBe(403);

        const switchRes = await withMutation(
            request(app).post('/agenda/auth/organizacion'),
            firstCookie,
        ).send({ organizacion: String(orgB) });
        expect(switchRes.status).toBe(200);
        const secondCookie = getSessionCookie(switchRes);

        const allowed = await withMutation(
            request(app).put('/agenda/api/config/roboSenderJob'),
            secondCookie,
        ).send({ timeoutMs: 9000 });
        expect(allowed.status).toBe(200);
        expect(allowed.body.data.timeoutMs).toBe(9000);
    });
});

describe('UI Agendash local y sanitización/auditoría', () => {
    it('sirve Agendash 8 con assets locales sin CDN', async () => {
        await createAuthUser([{ nombre: 'Org Admin', permisos: ['jobs:read', 'jobs:write'] }]);
        const loginRes = await login(12345678, 'secreto123');
        const cookie = getSessionCookie(loginRes);

        const noSlash = await withSession(request(app).get('/agenda'), cookie);
        expect(noSlash.status).toBe(302);
        expect(noSlash.headers.location).toBe('/agenda/');

        const page = await withSession(request(app).get('/agenda/'), cookie);
        expect(page.status).toBe(200);
        expect(page.text).toContain('<title>Agendash</title>');
        expect(page.text).toContain('./assets/');
        expect(page.text).not.toMatch(/https?:\/\//);

        const scriptMatch = page.text.match(/src="\.\/(assets\/[^"]+\.js)"/);
        const styleMatch = page.text.match(/href="\.\/(assets\/[^"]+\.css)"/);
        expect(scriptMatch).toBeTruthy();
        expect(styleMatch).toBeTruthy();
        const script = await withSession(request(app).get(`/agenda/${scriptMatch[1]}`), cookie);
        const style = await withSession(request(app).get(`/agenda/${styleMatch[1]}`), cookie);
        expect(script.status).toBe(200);
        expect(style.status).toBe(200);
    });

    it('sanitiza data de jobs y audita éxito/fallo de mutaciones', async () => {
        const fakeAudit = { log: jest.fn().mockResolvedValue(undefined) };
        setJobAuditLogger(fakeAudit);
        await createAuthUser([{ nombre: 'Org Audit', permisos: ['jobs:read', 'jobs:write'] }]);
        const loginRes = await login(12345678, 'secreto123');
        const cookie = getSessionCookie(loginRes);

        const updateRes = await withMutation(
            request(app).put('/agenda/api/config/roboSenderJob'),
            cookie,
        ).send({ cron: '0 4 * * * *', timeoutMs: 6000 });
        expect(updateRes.status).toBe(200);
        const successCall = fakeAudit.log.mock.calls[fakeAudit.log.mock.calls.length - 1][0];
        expect(successCall.action).toBe('job.admin.update_config');
        expect(successCall.data.job).toBe('roboSenderJob');
        expect(successCall.data.result).toBe('success');
        expect(successCall.data.actor.username).toBeDefined();
        expect(successCall.data.organizacion.nombre).toBe('Org Audit');
        expect(successCall.data.ip).toBeTruthy();
        expect(successCall.data.detail.before.cron).toBe('*/5 * * * * *');
        expect(successCall.data.detail.after.cron).toBe('0 4 * * * *');

        const invalidRes = await withMutation(
            request(app).put('/agenda/api/config/roboSenderJob'),
            cookie,
        ).send({ cron: 'cron-malo' });
        expect(invalidRes.status).toBe(422);
        const failureCall = fakeAudit.log.mock.calls[fakeAudit.log.mock.calls.length - 1][0];
        expect(failureCall.data.result).toBe('failure');
        expect(failureCall.data.job).toBe('roboSenderJob');

        const runRes = await withMutation(
            request(app).post('/agenda/api/jobs/run-now'),
            cookie,
        ).send({ name: 'roboSenderJob' });
        expect(runRes.status).toBe(200);
        const runCall = fakeAudit.log.mock.calls[fakeAudit.log.mock.calls.length - 1][0];
        expect(runCall.action).toBe('job.admin.run');
        expect(runCall.data.result).toBe('success');

        fakeService.jobs.set('sensitive-job', {
            _id: 'sensitive-job',
            name: 'roboSenderJob',
            data: {
                password: 'secreta-123',
                token: 'token-secreto',
                email: 'persona@example.com',
                nested: { secret: 'no-mostrar' },
                big: 'x'.repeat(5000),
            },
        });
        const listRes = await withSession(request(app).get('/agenda/api'), cookie);
        expect(listRes.status).toBe(200);
        const sensitive = listRes.body.jobs.find((item: any) => item.job._id === 'sensitive-job');
        expect(sensitive).toBeDefined();
        expect(sensitive.job.data.password).toBe('***');
        expect(sensitive.job.data.token).toBe('***');
        expect(sensitive.job.data.email).toBe('***');
        expect(sensitive.job.data.nested.secret).toBe('***');
        expect(sensitive.job.data.big.length).toBeLessThan(400);
        const serialized = JSON.stringify(listRes.body);
        expect(serialized).not.toContain('secreta-123');
        expect(serialized).not.toContain('token-secreto');
        expect(serialized).not.toContain('persona@example.com');
        expect(serialized).not.toContain('no-mostrar');
    });

    it('la UI vieja y node-schedule fueron retirados', async () => {
        const fs = require('fs');
        const root = path.resolve(__dirname, '../..');
        expect(fs.existsSync(path.join(root, 'jobs/scheduler.ts'))).toBe(false);
        expect(fs.existsSync(path.join(root, 'src/agenda-ui.ts'))).toBe(false);
        const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8'));
        expect(pkg.dependencies['node-schedule']).toBeUndefined();
        expect(pkg.scripts.jobs).toContain('agenda-worker');
    });
});
