
import { MongoQuery, ResourceBase } from '@andes/core';
import { tipoPrestacion as TipoPrestacion } from './schemas/tipoPrestacion';
import { Auth } from '../../auth/auth.class';
import { Request, Response } from '@andes/api-tool';
import { ISnomedConcept } from '../../modules/rup/schemas/snomed-concept';

class ConceptoTurneableResource extends ResourceBase {
    Model = TipoPrestacion;
    resourceName = 'conceptos-turneables';
    searchFileds = {
        search: ['term', 'fsn', 'semanticTag'],
        conceptId: MongoQuery.equalMatch,
        term: MongoQuery.partialString,
        fsn: MongoQuery.partialString,
        semanticTag: MongoQuery.partialString,
        noNominalizada: MongoQuery.equalMatch,
        auditable: MongoQuery.equalMatch,
        ambito: MongoQuery.equalMatch,
        agendaDinamica: MongoQuery.equalMatch,
        permisos: {
            field: '_id',
            fn: (value) => {
                return { $in: value };
            }
        },
        ids: MongoQuery.inArray.withField('_id'),
        teleConsulta: MongoQuery.equalMatch,
        permiteElegirAmbito: MongoQuery.equalMatch
    };
    middlewares = [Auth.authenticate()];
    routesAuthorization = {
        // Agrega un middleware antes de la ruta de SEARCH: /conceptos-turneables
        search: (req: Request, res: Response, next) => {
            if (req.query.permisos) {
                const permisosString = req.query.permisos as string;
                const permisos = Auth.getPermissions(req, permisosString);
                if (permisos.length === 1 && permisos[0] === '*') {
                    delete req.query.permisos;
                } else {
                    req.query.permisos = permisos;
                }
            }
            return next();
        }
    };

    /**
     * Devuelve todas los conceptos turneables dado un permiso. Esta funcion sirve para transformar los IDS a conceptId.
     * Si devuelve null es que se tiene todos los permisos. Sino devuelve con array.
     *
     * @param req Request de express
     * @param permiso String de permisos. Ej: rup:tipoPrestacion:?
     */
    async getByPermisos(req: Request, permiso: string): Promise<ISnomedConcept[]> {
        const prestacionesIDs = Auth.getPermissions(req, permiso);
        if (prestacionesIDs.length && prestacionesIDs[0] !== '*') {
            const conceptos = await this.search({ permisos: prestacionesIDs }, {}, req);
            return conceptos;
        }
        return null;
    }


}
export const ConceptosTurneablesCtr = new ConceptoTurneableResource({});
export const ConceptosTurneablesRouter = ConceptosTurneablesCtr.makeRoutes();
