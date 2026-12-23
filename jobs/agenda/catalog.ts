import * as fs from 'fs';
import * as path from 'path';
import { jobs as configuredJobs } from '../../config.private';
import { LEGACY_JOB_MANIFEST } from './legacy-jobs';

export interface AgendaJobDefinition {
    name: string;
    action: string;
    description: string;
    defaultCron: string;
    defaultTimezone: string;
    defaultTimeoutMs: number;
    defaultConcurrency: boolean;
    defaultEnabled: boolean;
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

export interface ConfiguredJobInput {
    when?: string;
    action?: string;
    concurrent?: boolean;
    timeout?: number;
}

export interface BuildCatalogOptions {
    projectRoot?: string;
    timezone?: string;
    jobs?: ConfiguredJobInput[];
}

export interface HandlerValidation {
    valid: boolean;
    reason?: string;
}

export const DEFAULT_AGENDA_TIMEZONE = process.env.AGENDA_TIMEZONE || 'America/Argentina/Buenos_Aires';
export const DEFAULT_JOB_TIMEOUT_MS = 600000;

const MANIFEST_DESCRIPTIONS: Record<string, string> = LEGACY_JOB_MANIFEST.reduce((acc, job) => {
    acc[job.name] = job.description;
    return acc;
}, {});

export function actionToJobName(action: string): string {
    return path.basename(action).replace(/\.(ts|js)$/i, '');
}

function projectRootFor(options: BuildCatalogOptions): string {
    return options.projectRoot || path.resolve(__dirname, '../..');
}

function resolveHandlerPath(action: string, projectRoot: string): string | null {
    if (!action || typeof action !== 'string') {
        return null;
    }
    const cleanAction = action.replace(/^\.\//, '');
    const resolved = path.resolve(projectRoot, cleanAction);
    const candidates = [resolved, `${resolved}.ts`, `${resolved}.js`];
    for (const candidate of candidates) {
        try {
            if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
                return candidate;
            }
        } catch (error) {
            // Se continúa con el siguiente candidato.
        }
    }
    return null;
}

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isDeclaredFunction(content: string, identifier: string): boolean {
    const id = escapeRegExp(identifier);
    const functionDeclaration = new RegExp(`(?:async\\s+)?function\\s+${id}\\s*\\(`);
    const assignedFunction = new RegExp(`(?:const|let|var)\\s+${id}\\s*=\\s*(?:async\\s*)?(?:function|\\()`);
    return functionDeclaration.test(content) || assignedFunction.test(content);
}

function hasExecutableExport(content: string): boolean {
    const assignmentPatterns = [
        /\bexport\s*=\s*([A-Za-z_$][\w$]*)\b/,
        /\bmodule\.exports\s*=\s*([A-Za-z_$][\w$]*)\b/,
    ];
    for (const pattern of assignmentPatterns) {
        const match = content.match(pattern);
        if (match && isDeclaredFunction(content, match[1])) {
            return true;
        }
    }
    if (/\bexport\s*=\s*(?:async\s+)?function\b/.test(content)) {
        return true;
    }
    if (/\bmodule\.exports\s*=\s*(?:async\s+)?function\b/.test(content)) {
        return true;
    }
    if (/\bexport\s+default\s+(?:async\s+)?function\b/.test(content)) {
        return true;
    }
    const defaultIdentifier = content.match(/\bexport\s+default\s+([A-Za-z_$][\w$]*)\b/);
    if (defaultIdentifier && isDeclaredFunction(content, defaultIdentifier[1])) {
        return true;
    }
    return false;
}

export function validateHandlerAction(action: string, projectRoot: string): HandlerValidation {
    const file = resolveHandlerPath(action, projectRoot);
    if (!file) {
        return { valid: false, reason: 'handler no encontrado' };
    }
    try {
        const content = fs.readFileSync(file, 'utf8');
        if (!hasExecutableExport(content)) {
            return { valid: false, reason: 'handler no ejecutable' };
        }
        return { valid: true };
    } catch (error) {
        return { valid: false, reason: 'handler no ejecutable' };
    }
}

export function handlerExists(action: string, projectRoot: string): boolean {
    return validateHandlerAction(action, projectRoot).valid;
}

export function buildCatalogReport(options: BuildCatalogOptions = {}): CatalogReport {
    const configured = (options.jobs !== undefined ? options.jobs : configuredJobs || []) as ConfiguredJobInput[];
    const projectRoot = projectRootFor(options);
    const timezone = options.timezone || process.env.AGENDA_TIMEZONE || DEFAULT_AGENDA_TIMEZONE;
    const catalog: AgendaJobDefinition[] = [];
    const omitted: OmittedConfiguredJob[] = [];
    const usedNames = new Set<string>();

    const addEntry = (job: ConfiguredJobInput, defaultEnabled: boolean, fallbackDescription?: string) => {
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
        const validation = validateHandlerAction(action, projectRoot);
        if (!validation.valid) {
            omitted.push({ action, when: job.when, reason: validation.reason || 'handler no encontrado' });
            return;
        }
        const timeout = Number(job.timeout);
        const timeoutMs = Number.isFinite(timeout) && timeout > 0 ? timeout : DEFAULT_JOB_TIMEOUT_MS;
        const concurrency = typeof job.concurrent === 'boolean' ? job.concurrent : false;
        usedNames.add(name);
        catalog.push({
            name,
            action,
            description: fallbackDescription || MANIFEST_DESCRIPTIONS[name] || `Job programado ${name}`,
            defaultCron: cron,
            defaultTimezone: timezone,
            defaultTimeoutMs: timeoutMs,
            defaultConcurrency: concurrency,
            defaultEnabled,
            supportsTimeout: true,
            supportsConcurrency: true,
        });
    };

    configured.forEach(job => addEntry(job, true));

    LEGACY_JOB_MANIFEST.forEach(manifestJob => {
        if (usedNames.has(manifestJob.name)) {
            return;
        }
        addEntry({
            when: manifestJob.defaultCron,
            action: manifestJob.action,
        }, manifestJob.defaultEnabled, manifestJob.description);
    });

    return { catalog, omitted, configured: catalog.length + omitted.length };
}

export function getCatalogReport(options: BuildCatalogOptions = {}): CatalogReport {
    return buildCatalogReport(options);
}

export function findJobDefinition(name: string, catalog?: AgendaJobDefinition[]): AgendaJobDefinition | undefined {
    const definitions = catalog || getCatalogReport().catalog;
    return definitions.find(definition => definition.name === name);
}
