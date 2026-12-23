import { seedJobsAdminModule, buildJobsAdminModule, JOBS_ADMIN_MODULE_PERMISSIONS } from './module-seed';
import permisos from '../../auth/permisos';
import { startMongoMemory } from './test-utils';

const { MongoClient } = require('mongodb');
const shiroTrie = require('shiro-trie');

jest.setTimeout(30000);

function findPermissionGroup(groups: any[], key: string): any {
    for (const group of groups) {
        if (group.key === key) {
            return group;
        }
        if (group.child) {
            const found = findPermissionGroup(group.child, key);
            if (found) {
                return found;
            }
        }
    }
    return null;
}

describe('Permisos y módulo de administración de jobs ANDES', () => {
    let mongod: any;
    let client: any;
    let db: any;

    beforeAll(async () => {
        const started = await startMongoMemory();
        mongod = started.mongod;
        client = new MongoClient(started.uri);
        await client.connect();
        db = client.db();
    });

    afterAll(async () => {
        if (client) {
            await client.close();
        }
        if (mongod) {
            await mongod.stop();
        }
    });

    beforeEach(async () => {
        await db.collection('modulos').deleteMany({});
        delete process.env.AGENDA_ADMIN_URL;
    });

    it('auth/permisos expone el grupo jobs con hojas read y write', () => {
        const group = findPermissionGroup(permisos, 'jobs');
        expect(group).toBeTruthy();
        expect(group.title).toBe('Administración de Jobs');
        const children = (group.child || []).map((item: any) => item.key);
        expect(children).toEqual(['read', 'write']);
    });

    it('seed de módulo es idempotente y configura permisos/linkAcceso', async () => {
        process.env.AGENDA_ADMIN_URL = 'http://localhost:3002/agenda';
        const first = await seedJobsAdminModule(db);
        expect(first.created).toBe(true);
        expect(first.updated).toBe(false);
        expect(first.module.linkAcceso).toBe('http://localhost:3002/agenda/');
        expect(first.module.permisos).toEqual(JOBS_ADMIN_MODULE_PERMISSIONS);
        expect(first.module.submodulos[0].permisos).toEqual(JOBS_ADMIN_MODULE_PERMISSIONS);
        expect(first.module.submodulos[0].linkAcceso).toBe('http://localhost:3002/agenda/');

        const second = await seedJobsAdminModule(db, { orden: 25 });
        expect(second.created).toBe(false);
        expect(second.updated).toBe(true);
        expect(second.module.orden).toBe(25);

        const docs = await db.collection('modulos').find({ nombre: 'Administración de Jobs' }).toArray();
        expect(docs).toHaveLength(1);
        expect(docs[0].submodulos).toHaveLength(1);
        expect(String(docs[0]._id)).toBe(String(buildJobsAdminModule().moduleId));
    });

    it('un usuario con jobs:read ve el módulo y sin permiso de jobs no', () => {
        const module = buildJobsAdminModule().doc;
        const withPermission = shiroTrie.new();
        withPermission.add(['jobs:read']);
        const moduleVisible = (module.permisos as string[]).some(
            permiso => withPermission.permissions(permiso).length > 0,
        );
        expect(moduleVisible).toBe(true);

        const withoutPermission = shiroTrie.new();
        withoutPermission.add(['mpi:paciente:getbyId']);
        const hidden = (module.permisos as string[]).some(
            permiso => withoutPermission.permissions(permiso).length > 0,
        );
        expect(hidden).toBe(false);
    });
});
