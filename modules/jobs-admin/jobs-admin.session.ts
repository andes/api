import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { AuthUsers } from '../../auth/schemas/authUsers';
import { Profesional } from '../../core/tm/schemas/profesional';
import { userScheduler } from '../../config.private';
import { Auth } from '../../auth/auth.class';
import { checkPassword } from '../../auth/ldap.controller';

const sha1Hash = require('sha1');

async function checkAndInactivateExpired(user: any): Promise<void> {
    let changed = false;
    const now = new Date();
    (user.organizaciones || []).forEach((org: any) => {
        if (org.activo && org.fechaVencimiento && org.fechaVencimiento < now) {
            org.activo = false;
            changed = true;
        }
    });
    if (changed) {
        user.audit(userScheduler);
        await user.save();
    }
}

async function findAuthUser(username: any): Promise<{ user: any; profesional: any } | null> {
    const [auth, profesional] = await Promise.all([
        AuthUsers.findOne({ usuario: username }),
        Profesional.findOne({ documento: String(username), habilitado: { $ne: false } }, { nombre: true, apellido: true }),
    ]);
    if (!auth) {
        return null;
    }
    await checkAndInactivateExpired(auth);
    return { user: auth, profesional };
}

async function findSessionData(username: any, organizacion: any): Promise<any> {
    const [auth, profesional] = await Promise.all([
        AuthUsers.findOne({ usuario: username, 'organizaciones._id': organizacion }),
        Profesional.findOne({ documento: String(username), habilitado: { $ne: false } }, { nombre: true, apellido: true }),
    ]);
    if (!auth) {
        return null;
    }
    await checkAndInactivateExpired(auth);
    const authOrganizacion = (auth.organizaciones || []).find(
        (item: any) => String(item._id) === String(organizacion),
    );
    if (!authOrganizacion) {
        return null;
    }
    return { usuario: auth, organizacion: authOrganizacion, profesional };
}

function createSessionPayload(user: any, authOrg: any, prof: any): any {
    const nombre = (prof && prof.nombre) || user.nombre;
    const apellido = (prof && prof.apellido) || user.apellido;
    const pacienteRestringido = (prof && prof.pacienteRestringido) || user.pacienteRestringido;
    return {
        pacienteRestringido,
        usuario: {
            id: String(user._id),
            nombreCompleto: `${nombre} ${apellido}`,
            nombre,
            apellido,
            username: user.usuario,
            documento: user.usuario,
        },
        organizacion: {
            _id: String(authOrg._id),
            id: String(authOrg._id),
            nombre: authOrg.nombre,
        },
        profesional: prof && String(prof._id),
        permisos: [...(user.permisosGlobales || []), ...(authOrg.permisos || [])],
        fechaVencimiento: authOrg.fechaVencimiento,
        feature: { ...(user.configuracion || {}) },
    };
}

export const AGENDA_SESSION_COOKIE = 'agenda_session';
export const AGENDA_COOKIE_PATH = '/agenda';

const revokedTokens = new Map<string, number>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function tokenLifetimeSeconds(): number {
    return typeof Auth.expiresIn === 'number' && Auth.expiresIn > 0 ? Auth.expiresIn : 8 * 60 * 60;
}

function cleanupRevokedTokens(): void {
    const now = Date.now();
    for (const [token, expiresAt] of revokedTokens.entries()) {
        if (expiresAt <= now) {
            revokedTokens.delete(token);
        }
    }
}

export function revokeAgendaToken(token?: string): void {
    if (!token) {
        return;
    }
    cleanupRevokedTokens();
    let expiresAt = Date.now() + tokenLifetimeSeconds() * 1000;
    try {
        const decoded: any = jwt.decode(token);
        if (decoded && decoded.exp) {
            expiresAt = decoded.exp * 1000;
        }
    } catch (error) {
        // Si no se puede decodificar se conserva la revocación por el tiempo de sesión.
    }
    revokedTokens.set(token, expiresAt);
}

export function isAgendaTokenRevoked(token: string): boolean {
    cleanupRevokedTokens();
    return revokedTokens.has(token);
}

export function resetRevokedAgendaTokens(): void {
    revokedTokens.clear();
}

export function parseCookies(header?: string): Record<string, string> {
    if (!header) {
        return {};
    }
    return header.split(';').reduce<Record<string, string>>((cookies, part) => {
        const separator = part.indexOf('=');
        if (separator === -1) {
            return cookies;
        }
        const name = part.slice(0, separator).trim();
        const rawValue = part.slice(separator + 1).trim();
        if (!name) {
            return cookies;
        }
        try {
            cookies[name] = decodeURIComponent(rawValue);
        } catch (error) {
            cookies[name] = rawValue;
        }
        return cookies;
    }, {});
}

export function getCookie(req: Request, name: string): string | undefined {
    return parseCookies(req.headers.cookie)[name];
}

export function isSecureCookie(): boolean {
    if (process.env.AGENDA_SESSION_COOKIE_SECURE === 'true') {
        return true;
    }
    if (process.env.AGENDA_SESSION_COOKIE_SECURE === 'false') {
        return false;
    }
    return process.env.NODE_ENV === 'production';
}

export function getSessionCookieOptions(maxAge?: number): any {
    return {
        httpOnly: true,
        secure: isSecureCookie(),
        sameSite: 'strict',
        path: AGENDA_COOKIE_PATH,
        ...(maxAge !== undefined ? { maxAge } : {}),
    };
}

export function setAgendaSessionCookie(res: Response, token: string): void {
    res.cookie(AGENDA_SESSION_COOKIE, token, getSessionCookieOptions(tokenLifetimeSeconds() * 1000));
}

export function clearAgendaSessionCookie(res: Response): void {
    const options = getSessionCookieOptions();
    delete options.maxAge;
    res.clearCookie(AGENDA_SESSION_COOKIE, options);
}

export interface AgendaSession {
    user: {
        id: string;
        type: string;
        usuario: any;
        organizacion: any;
        permisos: string[];
        profesional?: any;
        feature?: any;
        pacienteRestringido?: any;
    };
    token: string;
}

function buildSessionFromData(data: any, token: string): AgendaSession | null {
    if (!data || !data.usuario || !data.organizacion) {
        return null;
    }
    const org = data.organizacion;
    if (org.activo === false) {
        return null;
    }
    if (org.fechaVencimiento && new Date(org.fechaVencimiento) < new Date()) {
        return null;
    }
    const payload = createSessionPayload(data.usuario, org, data.profesional);
    return {
        token,
        user: {
            id: String(data.usuario._id),
            type: 'user-token-2',
            usuario: payload.usuario,
            organizacion: payload.organizacion,
            permisos: payload.permisos || [],
            profesional: payload.profesional,
            feature: payload.feature,
            pacienteRestringido: payload.pacienteRestringido,
        },
    };
}

export async function buildSessionFromToken(token: string): Promise<AgendaSession | null> {
    if (!token || isAgendaTokenRevoked(token)) {
        return null;
    }
    let decoded: any;
    try {
        decoded = Auth.validateToken(token);
    } catch (error) {
        decoded = null;
    }
    if (!decoded || decoded.type !== 'user-token-2' || !decoded.usuario || !decoded.organizacion) {
        return null;
    }
    try {
        const data = await findSessionData(decoded.usuario, decoded.organizacion);
        return buildSessionFromData(data, token);
    } catch (error) {
        return null;
    }
}

async function buildSessionForOrg(username: any, orgId: any): Promise<AgendaSession | null> {
    try {
        const data = await findSessionData(username, orgId);
        const sessionWithoutToken = buildSessionFromData(data, '');
        if (!sessionWithoutToken) {
            return null;
        }
        const token = Auth.generateUserToken2(username, orgId);
        sessionWithoutToken.token = token;
        return sessionWithoutToken;
    } catch (error) {
        return null;
    }
}

export interface LoginOutcome {
    status: 'invalid' | 'requiresOrganization' | 'success';
    organizations?: Array<{ _id: string; nombre: string }>;
    session?: AgendaSession;
    username?: string;
}

export async function authenticateAgendaUser(
    usuario: any,
    password: string,
    organizacion?: any,
): Promise<LoginOutcome> {
    const userResponse = await findAuthUser(usuario);
    if (!userResponse || !userResponse.user || userResponse.user.activo === false) {
        return { status: 'invalid' };
    }
    const user: any = userResponse.user;
    // Misma validación que el login actual de ANDES: checkPassword (LDAP/cache)
    // con fallback al hash SHA1 guardado en authUsers.
    const ldapUser: any = await checkPassword(user, password);
    let valid = !!ldapUser && typeof ldapUser === 'object';
    if (!valid && user.password && user.password === sha1Hash(password)) {
        valid = true;
    }
    if (!valid) {
        return { status: 'invalid' };
    }

    const organizations = (user.organizaciones || [])
        .filter((org: any) => org.activo !== false)
        .filter((org: any) => !org.fechaVencimiento || new Date(org.fechaVencimiento) > new Date())
        .map((org: any) => ({ _id: String(org._id), nombre: org.nombre, raw: org }));

    if (organizations.length === 0) {
        return { status: 'invalid' };
    }

    let selected: any = null;
    if (organizacion) {
        selected = organizations.find((org: any) => String(org._id) === String(organizacion));
        if (!selected) {
            return { status: 'invalid' };
        }
    } else if (organizations.length === 1) {
        selected = organizations[0];
    }

    if (!selected) {
        return {
            status: 'requiresOrganization',
            organizations: organizations.map((org: any) => ({ _id: org._id, nombre: org.nombre })),
        };
    }

    const session = await buildSessionForOrg(user.usuario, selected._id);
    if (!session) {
        return { status: 'invalid' };
    }
    if (ldapUser && ldapUser.nombre) {
        // Mismo comportamiento del login ANDES: actualiza nombre y cachea el hash del password validado.
        AuthUsers.updateOne(
            { _id: user._id },
            {
                $set: {
                    nombre: ldapUser.nombre,
                    apellido: ldapUser.apellido,
                    password: sha1Hash(password),
                    lastLogin: new Date(),
                },
            },
        ).catch(() => undefined);
    }
    return {
        status: 'success',
        session,
        username: String(user.usuario),
    };
}

export async function switchAgendaOrganization(
    currentUsername: any,
    organizacion: any,
): Promise<AgendaSession | null> {
    if (!organizacion) {
        return null;
    }
    const userResponse = await findAuthUser(currentUsername);
    if (!userResponse || !userResponse.user || userResponse.user.activo === false) {
        return null;
    }
    const user: any = userResponse.user;
    const org = (user.organizaciones || []).find((item: any) => String(item._id) === String(organizacion));
    if (!org || org.activo === false) {
        return null;
    }
    if (org.fechaVencimiento && new Date(org.fechaVencimiento) < new Date()) {
        return null;
    }
    return buildSessionForOrg(user.usuario, org._id);
}

export function hasJobPermission(req: Request, kind: 'read' | 'write'): boolean {
    const user = (req as any).user;
    if (!user || !user.permisos) {
        return false;
    }
    const canWrite = Auth.check(req, 'jobs:write');
    if (kind === 'write') {
        return canWrite;
    }
    return canWrite || Auth.check(req, 'jobs:read');
}

export const requireJobPermission = (kind: 'read' | 'write') => {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const user = (req as any).user;
        if (!user) {
            return next(401);
        }
        if (!hasJobPermission(req, kind)) {
            return next(403);
        }
        next();
    };
};

function wantsHtml(req: Request): boolean {
    const accept = req.headers.accept || '';
    return req.method === 'GET' && accept.includes('text/html');
}

export const checkAgendaSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const cookieToken = getCookie(req, AGENDA_SESSION_COOKIE);
    const queryToken = req.method === 'GET' && typeof req.query.token === 'string' && req.query.token.length > 0
        ? req.query.token
        : null;

    if (cookieToken) {
        const session = await buildSessionFromToken(cookieToken);
        if (session) {
            (req as any).user = session.user;
            (req as any).agendaSession = session;
            return next();
        }
        return next(401);
    }

    if (queryToken) {
        const session = await buildSessionFromToken(queryToken);
        if (session) {
            setAgendaSessionCookie(res, queryToken);
            (req as any).user = session.user;
            (req as any).agendaSession = session;
            return next();
        }
        return next(401);
    }

    if (wantsHtml(req)) {
        const path = (req.path || req.url || '').toString();
        if (!path.startsWith('/api')) {
            res.redirect(302, '/agenda/login');
            return;
        }
    }
    return next(401);
};

function getExpectedHosts(req: Request): string[] {
    const hosts: string[] = [];
    const forwardedHost = req.headers['x-forwarded-host'];
    if (typeof forwardedHost === 'string' && forwardedHost.length > 0) {
        hosts.push(forwardedHost.split(',')[0].trim().toLowerCase());
    }
    const host = req.headers.host;
    if (typeof host === 'string' && host.length > 0) {
        hosts.push(host.trim().toLowerCase());
    }
    return hosts.filter(Boolean);
}

export const validateCsrf = (req: Request, _res: Response, next: NextFunction): void => {
    const method = (req.method || 'GET').toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
        return next();
    }
    const source = req.headers.origin || req.headers.referer;
    if (!source || typeof source !== 'string') {
        return next(403);
    }
    let parsed: URL;
    try {
        parsed = new URL(source);
    } catch (error) {
        return next(403);
    }
    const expectedHosts = getExpectedHosts(req);
    if (expectedHosts.length === 0 || !expectedHosts.includes(parsed.host.toLowerCase())) {
        return next(403);
    }
    next();
};

function maxLoginAttempts(): number {
    const parsed = parseInt(process.env.AGENDA_LOGIN_MAX_ATTEMPTS || '5', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 5;
}

function loginWindowMs(): number {
    const parsed = parseInt(process.env.AGENDA_LOGIN_WINDOW_MS || '900000', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 900000;
}

export function loginRateLimitKey(req: Request): string {
    const raw = req.body && (req.body.usuario || req.body.identifier);
    const identifier = raw !== undefined && raw !== null ? String(raw).trim().toLowerCase() : '';
    const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
    return `${ip}:${identifier}`;
}

export function resetLoginRateLimiter(): void {
    loginAttempts.clear();
}

export function checkLoginRateLimit(req: Request, _res: Response, next: NextFunction): void {
    const key = loginRateLimitKey(req);
    const now = Date.now();
    const entry = loginAttempts.get(key);
    if (entry && entry.resetAt <= now) {
        loginAttempts.delete(key);
    }
    const current = loginAttempts.get(key);
    if (current && current.count >= maxLoginAttempts()) {
        return next(429);
    }
    next();
}

export function recordLoginFailure(req: Request): void {
    const key = loginRateLimitKey(req);
    const now = Date.now();
    const entry = loginAttempts.get(key);
    if (!entry || entry.resetAt <= now) {
        loginAttempts.set(key, { count: 1, resetAt: now + loginWindowMs() });
        return;
    }
    entry.count += 1;
}

export function resetLoginAttempts(req: Request): void {
    loginAttempts.delete(loginRateLimitKey(req));
}
