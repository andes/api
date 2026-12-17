import { ChildProcess, spawn as nodeSpawn } from 'child_process';
import * as path from 'path';
import { AgendaJobDefinition } from './catalog';
import { AgendaJobConfig, JobConfigRepository } from './job-config.repository';

export type SpawnFn = (command: string, args: string[], options: any) => ChildProcess;

export interface JobExecutorOptions {
    projectRoot?: string;
    spawn?: SpawnFn;
    nodePath?: string;
}

export function maxConcurrency(concurrency: boolean | number | undefined): number {
    if (concurrency === true) {
        return Infinity;
    }
    if (typeof concurrency === 'number' && Number.isInteger(concurrency) && concurrency > 0) {
        return concurrency;
    }
    return 1;
}

function resolveProjectRoot(options: JobExecutorOptions): string {
    return options.projectRoot || path.resolve(__dirname, '../..');
}

function executeChildProcess(
    jobName: string,
    action: string,
    timeoutMs: number,
    options: JobExecutorOptions,
): Promise<void> {
    const spawnFn = options.spawn || nodeSpawn;
    const projectRoot = resolveProjectRoot(options);
    const nodePath = options.nodePath || process.execPath;

    return new Promise<void>((resolve, reject) => {
        let settled = false;
        let stderrOutput = '';
        let child: ChildProcess;
        try {
            child = spawnFn(nodePath, ['jobs/manual.js', action], {
                cwd: projectRoot,
                env: process.env,
                stdio: ['ignore', 'pipe', 'pipe'],
            });
        } catch (error) {
            reject(new Error(`No se pudo iniciar el job ${jobName}: ${(error as Error).message}`));
            return;
        }

        const finish = (error?: Error) => {
            if (settled) {
                return;
            }
            settled = true;
            clearTimeout(timer);
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        };

        const timer = setTimeout(() => {
            if (settled) {
                return;
            }
            try {
                child.kill('SIGTERM');
            } catch (killError) {
                // El hijo pudo haber terminado entre el timeout y el kill.
            }
            finish(new Error(`Job ${jobName} excedió el timeout de ${timeoutMs}ms`));
        }, timeoutMs);

        if (child.stdout) {
            child.stdout.on('data', data => process.stdout.write(data));
        }
        if (child.stderr) {
            child.stderr.on('data', data => {
                stderrOutput = `${stderrOutput}${data.toString()}`.slice(-2000);
                process.stderr.write(data);
            });
        }
        child.on('error', error => {
            finish(new Error(`Error ejecutando job ${jobName}: ${error.message}`));
        });
        child.on('close', (code, signal) => {
            if (code === 0) {
                finish();
                return;
            }
            const suffix = signal ? ` (señal ${signal})` : '';
            const lines = stderrOutput.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
            const detail = lines.find(line => line.startsWith('[jobs]')) || lines[0];
            const detailSuffix = detail ? `: ${detail}` : '';
            finish(new Error(`Job ${jobName} finalizó con código ${code}${suffix}${detailSuffix}`));
        });
    });
}

export function createJobHandler(
    definition: AgendaJobDefinition,
    repository: JobConfigRepository,
    runningCounts: Map<string, number>,
    options: JobExecutorOptions = {},
): (job: any) => Promise<void> {
    return async (job: any): Promise<void> => {
        const config: AgendaJobConfig | null = await repository.findByName(definition.name);
        const enabled = config ? config.enabled : true;
        const timeoutMs = config ? config.timeoutMs : definition.defaultTimeoutMs;
        const concurrency = config ? config.concurrency : definition.defaultConcurrency;
        const action = (config && config.action) || definition.action;
        const isManual = !!(job && job.attrs && job.attrs.data && job.attrs.data.manual);

        if (!enabled && !isManual) {
            return;
        }

        const limit = maxConcurrency(concurrency);
        const running = runningCounts.get(definition.name) || 0;
        if (running >= limit) {
            throw new Error(`Job ${definition.name} ya está en ejecución (concurrency=${limit})`);
        }
        runningCounts.set(definition.name, running + 1);

        try {
            await executeChildProcess(definition.name, action, timeoutMs, options);
        } finally {
            const current = runningCounts.get(definition.name) || 1;
            if (current <= 1) {
                runningCounts.delete(definition.name);
            } else {
                runningCounts.set(definition.name, current - 1);
            }
        }
    };
}
