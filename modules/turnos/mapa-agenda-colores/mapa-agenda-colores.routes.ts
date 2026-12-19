import { asyncHandler } from '@andes/api-tool';
import { CustomError, MongoQuery, ResourceBase } from '@andes/core';
import { Router } from 'express';
import * as mongoose from 'mongoose';
import { Auth } from '../../../auth/auth.class';
import { MapaAgendaColores } from './mapa-agenda-colores.schema';

const PERMISO_ESCRITURA = 'tm:mapa-agenda-colores:global:write';

const PERMISOS_VER_MAPA = [
    'rup:servicio-intermedio:?',
    'rup:tipoPrestacion:?',
    'turnos:planificarAgenda:prestacion:?'
] as const;

export function puedeVerMapaAgenda(req: any): boolean {
    return PERMISOS_VER_MAPA.some((pattern) => {
        const permisos = Auth.getPermissions(req, pattern);
        return Boolean(permisos && permisos.length);
    });
}

function exigirVerMapa(req: any, res: any, next: any) {
    return puedeVerMapaAgenda(req) ? next() : next(403);
}

function exigirEscritura(req: any, res: any, next: any) {
    return Auth.check(req, PERMISO_ESCRITURA) ? next() : next(403);
}

function exigirIdValido(req: any, res: any, next: any) {
    const id = req.params.id;
    return id && mongoose.Types.ObjectId.isValid(id) ? next() : next(404);
}

function traducirErrorPersistencia(err: any): any {
    if (err instanceof CustomError) {
        return err;
    }
    if (err && (err.code === 11000 || err.code === 11001)) {
        return new CustomError('Ya existe un color para este concepto SNOMED', 400);
    }
    if (err && err.name === 'ValidationError') {
        return new CustomError(err.message, 400);
    }
    return err;
}

function hayFiltroConcepto(conceptIdRaw: any): boolean {
    if (conceptIdRaw === undefined || conceptIdRaw === null || conceptIdRaw === '') {
        return false;
    }
    return !(Array.isArray(conceptIdRaw) && conceptIdRaw.length === 0);
}

class MapaAgendaColoresController extends ResourceBase {
    Model = MapaAgendaColores;
    resourceName = 'mapa-agenda-colores';
    middlewares = [Auth.authenticate()];
    routesAuthorization = {
        search: exigirVerMapa,
        get: [exigirVerMapa, exigirIdValido],
        resolver: exigirVerMapa,
        post: exigirEscritura,
        patch: [exigirEscritura, exigirIdValido],
        delete: [exigirEscritura, exigirIdValido]
    };
    searchFileds = {
        conceptId: {
            field: 'concepto.conceptId',
            fn: MongoQuery.equalMatch
        },
        activo: MongoQuery.equalMatch,
        term: {
            field: 'concepto.term',
            fn: MongoQuery.partialString
        },
        search: ['concepto.term', 'concepto.conceptId']
    };

    /**
     * Colores vigentes por concepto. Query opcional: `conceptId` (uno o varios).
     * Los colores son globales: no hay precedencia entre ámbitos.
     */
    public async resolver(req: any, res: any, next: any) {
        try {
            const filtro: any = { activo: true };
            if (hayFiltroConcepto(req.query.conceptId)) {
                filtro['concepto.conceptId'] = MongoQuery.inArray(req.query.conceptId);
            }
            const documentos = await this.Model.find(filtro)
                .select('concepto.conceptId color')
                .lean();
            const respuesta = documentos
                .map((doc: any) => ({
                    conceptId: doc.concepto && doc.concepto.conceptId,
                    color: doc.color
                }))
                .filter((item: any) => item.conceptId);
            return res.json(respuesta);
        } catch (err) {
            return next(err);
        }
    }

    public async create(dto: any, req: any) {
        try {
            return await super.create(dto, req);
        } catch (err) {
            throw traducirErrorPersistencia(err);
        }
    }

    public async update(id: any, data: any, req: any) {
        try {
            return await super.update(id, data, req);
        } catch (err) {
            throw traducirErrorPersistencia(err);
        }
    }
}

export const MapaAgendaColoresCtr = new MapaAgendaColoresController({});

/**
 * ResourceBase registra GET /:id antes que extrasRoutes en @andes/core (sin fix publicado);
 * `resolver` no es ObjectId y el middleware de get devuelve 404.
 */
function mapaAgendaColoresRouter(): Router {
    const router = Router();
    const ctr = MapaAgendaColoresCtr;
    router.get(
        `/${ctr.resourceName}/resolver`,
        ...ctr.makeMiddleware('resolver'),
        asyncHandler(ctr.resolver.bind(ctr))
    );
    router.use(ctr.makeRoutes());
    return router;
}

export const MapaAgendaColoresRouter = mapaAgendaColoresRouter();
