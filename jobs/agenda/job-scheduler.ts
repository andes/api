import { AgendaJobConfig } from './job-config.repository';

export const RECURRING_JOB_DATA = { recurring: true, manual: false };
export const MANUAL_JOB_DATA = { manual: true };

interface JobLike {
    _id?: unknown;
    type?: string;
    repeatInterval?: string | number;
    repeatAt?: string;
    [key: string]: unknown;
}

function isRecurringJob(job: JobLike): boolean {
    return job.type === 'single' || !!job.repeatInterval || !!job.repeatAt;
}

async function removeRecurringJobs(agenda: any, name: string, keepJobId?: string): Promise<number> {
    const { jobs } = await agenda.queryJobs({ name });
    const recurring = (jobs as JobLike[]).filter(job =>
        isRecurringJob(job) && (!keepJobId || String(job._id) !== keepJobId),
    );
    const ids = recurring.map(job => job._id).filter((id): id is string => !!id);
    if (ids.length === 0) {
        return 0;
    }
    return agenda.cancel({ ids: ids.map(id => String(id)) });
}

/**
 * Sincroniza en Agenda la programación recurrente de un job según la configuración
 * persistida en `agendaJobConfigs`. Las ejecuciones manuales (type normal) no se tocan.
 */
export async function syncRecurringSchedule(agenda: any, config: AgendaJobConfig) {
    if (!config.enabled) {
        await removeRecurringJobs(agenda, config.name);
        return null;
    }
    const job = await agenda.every(config.cron, config.name, { ...RECURRING_JOB_DATA }, {
        timezone: config.timezone,
    });
    await removeRecurringJobs(agenda, config.name, String(job.attrs._id));
    return job;
}

export async function syncAllSchedules(agenda: any, configs: AgendaJobConfig[]): Promise<void> {
    for (const config of configs) {
        await syncRecurringSchedule(agenda, config);
    }
}
