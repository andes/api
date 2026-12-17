import * as fs from 'fs';
import * as path from 'path';
import { jobs as configuredJobs } from '../../config.private';

export interface AgendaJobDefinition {
    name: string;
    action: string;
    description: string;
    defaultCron: string;
    defaultTimezone: string;
    defaultTimeoutMs: number;
    defaultConcurrency: boolean;
    supportsTimeout: boolean;
    supportsConcurrency: boolean;
}

export interface OmittedConfiguredJob {
    action?: string;
    when?: string;
    reason: string;
}

export interface CatalogReport {
    catalog: AgendaJobDefinition[];
    omitted: OmittedConfiguredJob[];
    configured: number;
}

export interface BuildCatalogOptions {
    projectRoot?: string;
    timezone?: string;
    jobs?: Array<{ when?: string; action?: string; concurrent?: boolean; timeout?: number }>;
}

export const DEFAULT_AGENDA_TIMEZONE = process.env.AGENDA_TIMEZONE || 'America/Argentina/Buenos_Aires';
export const DEFAULT_JOB_TIMEOUT_MS = 600000;

const KNOWN_DESCRIPTIONS: Record<string, string> = {
    roboSenderJob: 'Envía notificaciones y mensajes programados (email, SMS, push, exportaciones)',
};

export function actionToJobName(action: string): string {
    return path.basename(action).replace(/\.(ts|js)$/i, '');
}

function projectRootFor(options: BuildCatalogOptions): string {
    return options.projectRoot || path.resolve(__dirname, '../..');
}

export function handlerExists(action: string, projectRoot: string): boolean {
    if (!action || typeof action !== 'string') {
        return false;
    }
    const cleanAction = action.replace(/^\.\//, '');
    const resolved = path.resolve(projectRoot, cleanAction);
    if (fs.existsSync(resolved)) {
        return true;
    }
    return fs.existsSync(`${resolved}.ts`) || fs.existsSync(`${resolved}.js`);
}

export function buildCatalogReport(options: BuildCatalogOptions = {}): CatalogReport {
    const jobs = (options.jobs || configuredJobs || []) as Array<{
        when?: string;
        action?: string;
        concurrent?: boolean;
        timeout?: number;
    }>;
    const projectRoot = projectRootFor(options);
    const timezone = options.timezone || process.env.AGENDA_TIMEZONE || DEFAULT_AGENDA_TIMEZONE;
    const catalog: AgendaJobDefinition[] = [];
    const omitted: OmittedConfiguredJob[] = [];
    const usedNames = new Set<string>();

    jobs.forEach(job => {
        const action = typeof job.action === 'string' ? job.action.trim() : '';
        const cron = typeof job.when === 'string' ? job.when.trim() : '';
        if (!action) {
            omitted.push({ action: job.action, when: job.when, reason: 'action requerido' });
            return;
        }
        if (!cron) {
            omitted.push({ action, when: job.when, reason: 'cron requerido' });
            return;
        }
        const name = actionToJobName(action);
        if (!name) {
            omitted.push({ action, when: job.when, reason: 'no se pudo derivar nombre del job' });
            return;
        }
        if (usedNames.has(name)) {
            omitted.push({ action, when: job.when, reason: `job duplicado para action ${action}` });
            return;
        }
        if (!handlerExists(action, projectRoot)) {
            omitted.push({ action, when: job.when, reason: 'handler no encontrado' });
            return;
        }
        const timeout = Number(job.timeout);
        const timeoutMs = Number.isFinite(timeout) && timeout > 0 ? timeout : DEFAULT_JOB_TIMEOUT_MS;
        const concurrency = typeof job.concurrent === 'boolean' ? job.concurrent : false;
        usedNames.add(name);
        catalog.push({
            name,
            action,
            description: KNOWN_DESCRIPTIONS[name] || `Job programado ${name}`,
            defaultCron: cron,
            defaultTimezone: timezone,
            defaultTimeoutMs: timeoutMs,
            defaultConcurrency: concurrency,
            supportsTimeout: true,
            supportsConcurrency: true,
        });
    });

    return { catalog, omitted, configured: jobs.length };
}

export function getCatalogReport(options: BuildCatalogOptions = {}): CatalogReport {
    return buildCatalogReport(options);
}

export function findJobDefinition(name: string, catalog?: AgendaJobDefinition[]): AgendaJobDefinition | undefined {
    const definitions = catalog || getCatalogReport().catalog;
    return definitions.find(definition => definition.name === name);
}
