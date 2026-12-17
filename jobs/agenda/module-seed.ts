import { resolveAgendaMongoUri } from './agenda-runtime';

const { ObjectId, MongoClient } = require('mongodb');
const sha1 = require('sha1');

export const JOBS_ADMIN_MODULE_PERMISSIONS = ['jobs:?'];

export interface JobsAdminModuleData {
    moduleId: any;
    submoduleId: any;
    doc: any;
}

export interface SeedJobsModuleOptions {
    linkAcceso?: string;
    orden?: number;
    color?: string;
}

export interface SeedJobsModuleResult {
    created: boolean;
    updated: boolean;
    module: any;
}

function normalizeLink(link: string): string {
    return link.endsWith('/') ? link : `${link}/`;
}

export function buildJobsAdminModule(options: SeedJobsModuleOptions = {}): JobsAdminModuleData {
    const linkAcceso = normalizeLink(
        options.linkAcceso || process.env.AGENDA_ADMIN_URL || 'http://localhost:3002/agenda/',
    );
    const color = options.color || '#5a7da0';
    const orden = options.orden !== undefined ? options.orden : 20;
    const moduleId = new ObjectId(sha1('andes-jobs-admin-module').slice(0, 24));
    const submoduleId = new ObjectId(sha1('andes-jobs-admin-submodule').slice(0, 24));

    return {
        moduleId,
        submoduleId,
        doc: {
            _id: moduleId,
            nombre: 'Administración de Jobs',
            descripcion: 'Administra los jobs programados de ANDES',
            subtitulo: 'Jobs',
            icono: 'calendario-rango-bold',
            linkAcceso,
            color,
            orden,
            activo: true,
            permisos: JOBS_ADMIN_MODULE_PERMISSIONS,
            submodulos: [{
                _id: submoduleId,
                activo: true,
                nombre: 'Jobs programados',
                linkAcceso,
                icono: 'calendario-rango-bold',
                color,
                orden: 0,
                permisos: JOBS_ADMIN_MODULE_PERMISSIONS,
            }],
        },
    };
}

export async function seedJobsAdminModule(db: any, options: SeedJobsModuleOptions = {}): Promise<SeedJobsModuleResult> {
    const { moduleId, doc } = buildJobsAdminModule(options);
    const collection = db.collection('modulos');
    const { _id, ...fields } = doc;
    const result = await collection.updateOne(
        { _id: moduleId },
        { $set: fields },
        { upsert: true },
    );
    const created = !!(result && result.upsertedCount && result.upsertedCount > 0);
    return {
        created,
        updated: !created,
        module: doc,
    };
}

async function main(): Promise<void> {
    const uri = resolveAgendaMongoUri();
    const client = new MongoClient(uri);
    await client.connect();
    try {
        const result = await seedJobsAdminModule(client.db());
        process.stdout.write(`${JSON.stringify({
            created: result.created,
            updated: result.updated,
            moduleId: result.module._id,
            nombre: result.module.nombre,
            permiso: JOBS_ADMIN_MODULE_PERMISSIONS,
            linkAcceso: result.module.linkAcceso,
        }, null, 2)}\n`);
    } finally {
        await client.close();
    }
}

if (require.main === module) {
    main().catch(error => {
        process.stderr.write(`Error sembrando módulo de administración de jobs: ${(error && error.stack) || error}\n`);
        process.exit(1);
    });
}
