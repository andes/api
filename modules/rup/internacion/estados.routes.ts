import { Estados } from './estados.schema';
import { Auth } from '../../../auth/auth.class';
import { ResourceBase, MongoQuery } from '@andes/core';
import { actualizarCapacidad } from './estados.controller';

class EstadosResource extends ResourceBase {
    Model = Estados;
    resourceName = 'estados';
    middlewares = [Auth.authenticate()];
    extrasRoutes = [
        { method: 'put', path: ':id/capacidad-ocupacion/:conceptId', callback: 'guardarCapacidad' },
        { method: 'delete', path: ':id/capacidad-ocupacion/:conceptId', callback: 'eliminarCapacidad' }
    ];
    searchFileds = {
        organizacion: MongoQuery.matchString,
        ambito: MongoQuery.matchString,
        capa: MongoQuery.matchString,
        estado: {
            field: 'estados.key',
            fn: MongoQuery.matchString
        },
    };

    public async populate(data: any) {
        // Las rutas genéricas conservan la capacidad; su edición requiere el endpoint del panel.
        const dto = { ...data };
        Object.keys(dto).forEach(key => {
            if (key === 'capacidadOcupacion' || key.startsWith('capacidadOcupacion.')) {
                delete dto[key];
            }
        });
        return dto;
    }

    public guardarCapacidad(req, res) {
        return actualizarCapacidad(req, res, false);
    }

    public eliminarCapacidad(req, res) {
        return actualizarCapacidad(req, res, true);
    }

    public async encontrar(organizacion, ambito, capa) {
        const elementos = await this.search({ organizacion, ambito, capa }, {}, null);
        if (elementos.length > 0) {
            return elementos[0];
        }

        return null;
    }
}

export const EstadosCtr = new EstadosResource({});
export const EstadosRouter = EstadosCtr.makeRoutes();
