import { asyncHandler, Request } from '@andes/api-tool';
import { MongoQuery } from '@andes/core';
import { EventCore } from '@andes/event-bus';
import * as express from 'express';
import * as moment from 'moment';
import { Types } from 'mongoose';
import { AppCache } from '../../../connections';
import { PacienteCtr } from '../../../core-v2/mpi/paciente/paciente.routes';
import { SnomedCtr } from '../../../core/term/controller/snomed.controller';
import { tipoPrestacion as tipoPrestacionModel } from '../../../core/tm/schemas/tipoPrestacion';
import { getObraSocial } from '../../../modules/obraSocial/controller/obraSocial';
import { removeDiacritics } from '../../../utils/utils';
import { getVisualizadorURL } from '../../pacs';
import { saveTurnoProfesional } from '../../turnos/controller/agenda';
import { getTurnoById } from '../../turnos/controller/turnosController';
import { elementosRUPAsSet } from '../controllers/elementos-rup.controller';
import { dashboardSolicitudes } from '../controllers/estadisticas';
import * as frecuentescrl from '../controllers/frecuentesProfesional';
import { estaFueraDePlazoRomperValidacion, hudsPaciente, saveEnHistorial, updateRegistroHistorialSolicitud } from '../controllers/prestacion';
import { registrosProfundidad } from '../controllers/rup';
import { buscarYCrearSolicitudes, getDetalleSolicitud } from '../controllers/solicitudes.controller';
import { IPrestacionDoc } from '../prestaciones.interface';
import { Prestacion } from '../schemas/prestacion';
import { Auth } from './../../../auth/auth.class';
import { parseDate } from './../../../shared/parse';
import { Agenda } from '../../turnos/schemas/agenda';
import { generarPrecargaReceta } from '../../recetas/recetasController';

const router = express.Router();

/**
 * Indica si corresponde aplicar el filtro de la HUDS parcial por tipo de prestación
 * sobre las solicitudes del paciente.
 */
function aplicarFiltroHudsSolicitudes(req: any): boolean {
    if (Auth.check(req, 'huds:visualizacionHuds')) {
        return false;
    }
    const parcial = Auth.check(req, 'huds:visualizacionParcialHuds:*') || Auth.check(req, 'huds:visualizacionParcialHuds:solicitudes');
    if (!parcial) {
        return false;
    }
    const hudsTipoPrestaciones = Auth.getPermissions(req, 'huds:visualizacionParcialHuds:tipoPrestacion:?');
    return !!hudsTipoPrestaciones?.length && hudsTipoPrestaciones[0] !== '*';
}

async function obtenerConceptosPermitidosHuds(req: any): Promise<Set<string> | null> {
    if (!aplicarFiltroHudsSolicitudes(req)) {
        return null;
    }
    const ids = Auth.getPermissions(req, 'huds:visualizacionParcialHuds:tipoPrestacion:?')
        .filter(id => Types.ObjectId.isValid(id))
        .map(id => Types.ObjectId(id));
    const prestaciones = await tipoPrestacionModel.find({ _id: { $in: ids } }, { conceptId: 1 }).lean();
    return new Set(prestaciones.map(prestacion => prestacion.conceptId).filter(Boolean));
}

function filtrarRegistrosSolicitudHuds(registros: any[], conceptosPermitidos: Set<string>): void {
    if (!Array.isArray(registros)) {
        return;
    }
    for (let i = registros.length - 1; i >= 0; i--) {
        const registro = registros[i];
        if (registro.esSolicitud) {
            const conceptId = registro.valor?.solicitudPrestacion?.prestacionSolicitada?.conceptId;
            if (!conceptosPermitidos.has(conceptId)) {
                registros.splice(i, 1);
                continue;
            }
        }
        filtrarRegistrosSolicitudHuds(registro.registros, conceptosPermitidos);
    }
}

function filtrarSolicitudesHuds(prestacion: any, conceptosPermitidos: Set<string>): void {
    filtrarRegistrosSolicitudHuds(prestacion.ejecucion?.registros, conceptosPermitidos);
}

/** *
 *  Buscar un determinado concepto snomed ya sea en una prestación especifica o en la huds completa de un paciente
 *
 * @param idPaciente: id mongo del paciente
 * @param estado: buscar en prestaciones con un estado distinto a validada
 * @param idPrestacion: buscar concepto/s en una prestacion especifica
 * @param deadline: fecha de partida para la busqueda
 * @param expresion: expresion snomed que incluye los conceptos que estamos buscando
 *
 */

router.get('/prestaciones/huds/:idPaciente', async (req: any, res, next) => {

    // verificamos que sea un ObjectId válido
    if (!Types.ObjectId.isValid(req.params.idPaciente)) {
        return res.status(404).send('Paciente no encontrado');
    }

    try {
        // por defecto traemos todas las validadas, si no vemos el estado que viene en la request
        const id = req.params.idPaciente;
        const estado = req.query.estado || 'validada';
        const idPrestacion = req.query.idPrestacion;
        const deadline = req.query.deadline;
        const expresion = req.query.expresion;
        const valor = req.query.valor;
        const termSearch = req.query.termSearch;
        const form = req.query.form;

        const response = await hudsPaciente(id, expresion, idPrestacion, estado, deadline, valor, termSearch, form);
        if (!response) {
            return res.status(404).send('Turno no encontrado');
        }
        return res.json(response);

    } catch (e) {
        return next(e);
    }
});


router.get('/prestaciones/resumenPaciente/:idPaciente', async (req: any, res, next) => {

    // verificamos que sea un ObjectId válido
    if (!Types.ObjectId.isValid(req.params.idPaciente)) {
        return res.status(404).send('Turno no encontrado');
    }
    // por defecto traemos todas las validadas, si no vemos el estado que viene en la request
    const query = {
        'paciente.id': req.params.idPaciente,
        'estadoActual.tipo': req.query.estado ? req.query.estado : 'validada'
    };

    if (req.query.idPrestacion) {
        query['_id'] = Types.ObjectId(req.query.idPrestacion);
    }

    const prestaciones = await Prestacion.find(query);

    if (req.query.consultaPrincipal && req.query.conceptos) {
        const consultaPrincipal = req.query.consultaPrincipal;
        let conceptosBuscados = JSON.parse(req.query.conceptos);
        const conceptosAux = [];
        let concepto;

        /* Se recorre el arreglo 'conceptosBuscados' para separar aquellos conceptos que son una expresion de snomed
        ya que requieren una consulta a su DB para traer los conceptos concretos que se buscarán */
        for (let i = 0; i < conceptosBuscados.length; i++) {
            concepto = conceptosBuscados[i];

            // si el concepto buscado es una expresion snomed ..
            if (!/^([0-9])+$/.test(concepto.conceptId)) {
                const conceptosArray = await SnomedCtr.getConceptByExpression(concepto.conceptId);
                conceptosAux.push({ titulo: concepto.titulo, conceptos: conceptosArray });
            } else {
                // Si no es una expresion snomed se almacena en un arreglo como unico elemento
                conceptosAux.push({ titulo: concepto.titulo, conceptos: [concepto] });
            }
        }
        conceptosBuscados = conceptosAux;


        /* Los 'conceptosBuscados' que se quieren encontrar, son sólo los que pertenecen a la consulta 'consultaPrincipal',
            para esto se realiza el siguiente filtro mediante una consulta snomed */

        const filtroPrestaciones = await SnomedCtr.getConceptByExpression(consultaPrincipal);

        const data = [];

        // Para cada prestación del paciente se busca si contiene una 'consultaPrincipal'
        prestaciones.forEach((prestacion: any) => {
            const registros = [];
            let motivoConsulta;
            let resultBusqueda = [];
            // recorremos los registros de cada prestacion del paciente.
            prestacion.ejecucion.registros.forEach(reg => {
                // Si alguna prestación matchea con una de las anteriormente filtradas..
                if (filtroPrestaciones.find(fp => fp.conceptId === reg.concepto.conceptId)) {
                    motivoConsulta = { term: reg.concepto.term, conceptId: reg.concepto.conceptId };
                    let dto;
                    /* Por cada concepto buscado se genera un obj json para retornar. Si el concepto no fue encontrado
                        se inserta de todas maneras con 'contenido' nulo para conservar registro del resultado */
                    conceptosBuscados.forEach(conceptos => {
                        dto = { titulo: conceptos.titulo, contenido: null };
                        resultBusqueda = registrosProfundidad(reg, conceptos.conceptos);

                        if (resultBusqueda.length) {
                            dto.contenido = resultBusqueda[0];
                        }
                        registros.push(dto);
                    });

                    if (registros.length) {
                        // se agrega la prestacion y los conceptos matcheados al arreglo a retornar
                        data.push({
                            motivo: motivoConsulta,
                            fecha: prestacion.createdAt,
                            profesional: prestacion.createdBy,
                            conceptos: registros
                        }
                        );
                    }
                }
            });
        });
        res.json(data);

    } else {
        return next(404);
    }
});

router.post('/solicitudes/dashboard', async (req, res, next) => {
    const solicitudes = await dashboardSolicitudes(req.body, (req as any).user);
    return res.json(solicitudes);
});


router.get('/prestaciones/servicio-intermedio', async (req: any, res, next) => {
    const servicios = Auth.getPermissions(req, 'rup:servicio-intermedio:?').map(id => new Types.ObjectId(id));
    const query = {
        inicio: 'servicio-intermedio',
        servicioIntermedioId: MongoQuery.inArray(servicios),
        'estadoActual.tipo': { $nin: ['anulada', 'modificada'] },
        'solicitud.turneable': { $in: [null, false] },
        'solicitud.fecha': MongoQuery.matchDate(req.query.fecha)
    };
    const prestaciones = await Prestacion.find(query);
    res.json(prestaciones);
});

router.get('/prestaciones/solicitudes', async (req: any, res, next) => {
    try {
        let indice = 'TOP-ENTRADA';
        if (req.query.solicitudDesdeActualizacion) {
            indice = 'TOP-ENTRADA-UPDATED';
        };

        const pipeline = [];
        const match: any = { $and: [] };

        if (!req.query.idPaciente) {
            match.$and.push({ inicio: 'top' });
        }

        if (req.query.solicitudDesde) {
            match.$and.push({ createdAt: { $gte: (moment(req.query.solicitudDesde).startOf('day').toDate() as any) } });
        }

        if (req.query.solicitudHasta) {
            match.$and.push({ createdAt: { $lte: (moment(req.query.solicitudHasta).endOf('day').toDate() as any) } });
        }

        if (req.query.solicitudDesdeActualizacion) {
            match.$and.push({ updatedAt: { $gte: (moment(req.query.solicitudDesdeActualizacion).startOf('day').toDate() as any) } });
        }

        if (req.query.solicitudHastaActualizacion) {
            match.$and.push({ updatedAt: { $lte: (moment(req.query.solicitudHastaActualizacion).endOf('day').toDate() as any) } });
        }

        if (req.query.pacienteDocumento) {
            match.$and.push({ 'paciente.documento': { $eq: req.query.pacienteDocumento } });
        }

        if (req.query.origen === 'top') {
            match.$and.push({ inicio: 'top' });
            // Si se consulta la HUDS de un paciente puntual (idPaciente) no se excluyen
            // las solicitudes derivadas (con prestacionOrigen), ya que también son parte
            // de su historia. En la bandeja de entrada del TOP (sin idPaciente) sí se excluyen.
            if (!req.query.idPaciente) {
                match.$and.push({ 'solicitud.prestacionOrigen': { $exists: false } });
            }
        }

        if (req.query.tieneTurno !== undefined) {
            match.$and.push({ 'solicitud.turno': req.query.tieneTurno ? { $ne: null } : { $eq: null } });
        }

        if (req.query.organizacion) {
            const organizacionesDestino = Array.isArray(req.query.organizacion) ? req.query.organizacion : [req.query.organizacion];
            if (req.query.referidas) {
                match.$and.push({
                    $or: [
                        { 'solicitud.organizacion.id': { $in: organizacionesDestino.map(id => Types.ObjectId(id)) } },
                        {
                            'solicitud.historial': {
                                $elemMatch: {
                                    $and: [
                                        { accion: 'referir' },
                                        { 'createdBy.organizacion._id': req.query.organizacion }
                                    ]
                                }
                            }
                        }
                    ]
                });

            } else {
                match.$and.push({ 'solicitud.organizacion.id': { $in: organizacionesDestino.map(id => Types.ObjectId(id)) } });
            }
        }

        if (req.query.organizacionOrigen) {
            indice = 'TOP-SALIDA';
            if (req.query.solicitudDesdeActualizacion) {
                indice = 'TOP-SALIDA-UPDATED';
            };
            const organizacionesOrigen = Array.isArray(req.query.organizacionOrigen) ? req.query.organizacionOrigen : [req.query.organizacionOrigen];
            match.$and.push({ 'solicitud.organizacionOrigen.id': { $in: organizacionesOrigen.map(id => Types.ObjectId(id)) } });
        }

        if (req.query.prioridad) {
            match.$and.push({ 'solicitud.registros.0.valor.solicitudPrestacion.prioridad': req.query.prioridad });
        }

        if (req.query.idPaciente) {
            indice = undefined;
            if (String(req.query.agregarVinculados) === 'true') {
                const paciente = await PacienteCtr.findById(req.query.idPaciente);
                const idsAndes = [Types.ObjectId(req.query.idPaciente)];
                if (paciente && paciente.identificadores) {
                    paciente.identificadores.forEach((identificador: any) => {
                        if (identificador.entidad === 'ANDES' && Types.ObjectId.isValid(identificador.valor)) {
                            idsAndes.push(Types.ObjectId(identificador.valor));
                        }
                    });
                }
                match.$and.push({ 'paciente.id': { $in: idsAndes } });
            } else {
                match.$and.push({ 'paciente.id': Types.ObjectId(req.query.idPaciente) });
            }
        }

        if (req.query.idProfesional) {
            match.$and.push({ 'solicitud.profesional.id': Types.ObjectId(req.query.idProfesional) });
        }

        if (req.query.idProfesionalOrigen) {
            match.$and.push({ 'solicitud.profesionalOrigen.id': Types.ObjectId(req.query.idProfesionalOrigen) });
        }

        if (req.query.prestacionDestino) {
            const prestacionesDestino = Array.isArray(req.query.prestacionDestino) ? req.query.prestacionDestino : [req.query.prestacionDestino];
            match.$and.push({ 'solicitud.tipoPrestacion.conceptId': { $in: prestacionesDestino } });
        }

        if (req.query.tipoPrestaciones) {
            let tipoPrestaciones = req.query.tipoPrestaciones;
            tipoPrestaciones = Array.isArray(tipoPrestaciones) ? tipoPrestaciones : [tipoPrestaciones];
            match.$and.push({
                $or: [
                    { 'solicitud.tipoPrestacion.id': { $in: tipoPrestaciones.map(e => Types.ObjectId(e)) } },
                    { 'solicitud.tipoPrestacionOrigen.id': { $in: tipoPrestaciones.map(e => Types.ObjectId(e)) } }]
            });
        }

        // HUDS parcial: filtra solicitudes del paciente según el permiso de tipo de prestación de solicitudes
        let conceptosPermitidosHuds: Set<string> = null;
        if (req.query.idPaciente && aplicarFiltroHudsSolicitudes(req)) {
            const hudsTipoPrestaciones = Auth.getPermissions(req, 'huds:visualizacionParcialHuds:tipoPrestacion:?');
            match.$and.push({ 'solicitud.tipoPrestacion.id': { $in: hudsTipoPrestaciones.map(e => Types.ObjectId(e)) } });
            conceptosPermitidosHuds = await obtenerConceptosPermitidosHuds(req);
        }

        if (req.query.estados) {
            match.$and.push({ 'estadoActual.tipo': { $in: (typeof req.query.estados === 'string') ? [req.query.estados] : req.query.estados } });
        }

        pipeline.push({ $match: match });

        if (req.query.conceptoAsociado) {
            pipeline.push({
                $match: { 'solicitud.registros.valor.solicitudPrestacion.conceptoAsociado.conceptId': req.query.conceptoAsociado }
            });
        }

        pipeline.push({ $addFields: { registroSolicitud: { $arrayElemAt: ['$solicitud.registros', 0] } } });
        const project = {
            $project: {
                id: '$_id',
                inicio: 1,
                paciente: 1,
                solicitud: 1,
                ejecucion: 1,
                noNominalizada: 1,
                estados: 1,
                estadoActual: 1,
                createdAt: 1,
                createdBy: 1,
                updatedAt: 1,
                updatedBy: 1,
                esPrioritario: {
                    $cond: {
                        if: { $eq: ['$registroSolicitud.valor.solicitudPrestacion.prioridad', 'prioritario'] },
                        then: -1,
                        else: 1
                    }
                },
            }
        };

        if (req.query.paciente && !Types.ObjectId.isValid(req.query.paciente)) {
            project.$project['datosPaciente'] = {
                $concat: [
                    '$paciente.nombre', ' ',
                    '$paciente.apellido', ' ',
                    '$paciente.documento', ' ',
                    { $ifNull: ['$paciente.numeroIdentificacion', ''] }, ' ',
                    { $ifNull: ['$paciente.alias', ''] }]
            };
        }

        pipeline.push(project);

        if (req.query.paciente) {
            if (Types.ObjectId.isValid(req.query.paciente)) {
                pipeline.push({
                    $match: { 'paciente.id': Types.ObjectId(req.query.paciente) }
                });
            } else {
                const conditions = {};
                conditions['$and'] = [];
                const words = (req.query.paciente as any).toUpperCase().split(' ');
                words.forEach((word) => {
                    word = word.replace(/([-()\[\]{}+?*.$\^|,:#<!\\])/g, '\\$1').replace(/\x08/g, '\\x08').replace('ñ', 'n');
                    const expWord = removeDiacritics(word) + '.*';
                    conditions['$and'].push({ datosPaciente: { $regex: expWord } });
                });

                pipeline.push({
                    $match: conditions
                });
            }
        }

        const sort = {};
        sort['esPrioritario'] = 1;

        if (req.query.sortBy) {
            const sortMap = {
                fechaSolicitud: 'solicitud.fecha',
                fechaRegistro: 'createdAt',
                actualizacion: 'updatedAt'
            };

            let sortBy = req.query.sortBy;
            let sortOrder = -1;

            if (sortBy.endsWith('Asc')) {
                sortBy = sortBy.replace('Asc', '');
                sortOrder = 1;
            } else if (sortBy.endsWith('Desc')) {
                sortBy = sortBy.replace('Desc', '');
                sortOrder = -1;
            }

            const field = sortMap[sortBy];
            if (field) {
                sort[field] = sortOrder;
            }
        } else {
            if (req.query.ordenFecha || req.query.ordenFechaAsc) {
                sort['solicitud.fecha'] = -1;
            } else if (req.query.solicitudDesde && req.query.solicitudHasta) {
                sort['solicitud.fecha'] = 1;
            } else if (req.query.ordenFechaEjecucion) {
                sort['ejecucion.fecha'] = -1;
            } else if (req.query.solicitudDesdeActualizacion && req.query.solicitudHastaActualizacion) {
                sort['updatedAt'] = 1;
            }
        }

        pipeline.push({ $sort: sort });

        if (req.query.skip) {
            pipeline.push({ $skip: parseInt(req.query.skip, 10) });
        }

        if (req.query.limit) {
            pipeline.push({ $limit: parseInt(req.query.limit, 10) });
        }
        const resultados = await Prestacion.aggregate(pipeline).option({ hint: indice }).allowDiskUse(true);
        if (conceptosPermitidosHuds) {
            resultados.forEach(prestacion => filtrarSolicitudesHuds(prestacion, conceptosPermitidosHuds));
        }
        res.json(resultados);
    } catch (err) {
        return next(err);
    }
});

router.get('/prestaciones/sin-validar', async (req: any, res, next) => {
    try {
        const usuarioId = req.user?.usuario?.id;
        const organizacionId = Auth.getOrganization(req);

        if (!usuarioId || !organizacionId) {
            return res.status(403).json({ message: 'Usuario u organización no asociados' });
        }

        const skipParam = Number.parseInt(req.query.skip, 10);
        const limitParam = Number.parseInt(req.query.limit, 10);
        const skip = Number.isNaN(skipParam) ? 0 : Math.max(skipParam, 0);
        const limit = Number.isNaN(limitParam) || limitParam <= 0 ? 15 : Math.min(limitParam, 100);

        const filtro = {
            'estadoActual.tipo': 'ejecucion',
            'estadoActual.createdBy.id': usuarioId,
            'solicitud.ambitoOrigen': 'ambulatorio',
            'solicitud.organizacion.id': Types.ObjectId(organizacionId)
        };

        // Todo sale del token de logueo, no de params, asi que el usuario no puede pedir las de otro profesional.
        const prestaciones = await Prestacion.find(filtro)
            .select('paciente solicitud.tipoPrestacion solicitud.turno solicitud.profesional ejecucion.fecha estadoActual.tipo')
            .sort({ 'ejecucion.fecha': -1, _id: -1 })
            .skip(skip)
            .limit(limit + 1);

        // hasMore le indica a la app si debe seguir scrolleando o cortar. Luego items lo que hace es descontar un elemento si llegara a sobrar
        // Ej: Vienen 16 documentos, hasMore = true, items = primeros 15, el 16 solo lo usa para saber si hay mas.
        const hasMore = prestaciones.length > limit;
        const items = hasMore ? prestaciones.slice(0, limit) : prestaciones;

        // Calcula si hay mas y arma la pagina real.
        const turnoIds = items
            .filter(prestacion => prestacion.solicitud?.turno)
            .map(prestacion => prestacion.solicitud.turno);

        const turnosPorId = new Map<string, any>();

        // Junta los ids del turno de la pagina. Solo de items, no del documento extra.
        if (turnoIds.length) {
            const agendas = await Agenda.find({
                $or: [
                    { 'bloques.turnos._id': { $in: turnoIds } },
                    { 'sobreturnos._id': { $in: turnoIds } }
                ]
            })
                .select('bloques.turnos._id bloques.turnos.asistencia sobreturnos._id sobreturnos.asistencia')
                .lean();

            for (const agenda of agendas) {
                for (const bloque of agenda.bloques || []) {
                    for (const turno of bloque.turnos || []) {
                        turnosPorId.set(String(turno._id), {
                            encontrado: true,
                            id: String(turno._id),
                            idAgenda: String(agenda._id),
                            tipoTurno: 'turno',
                            asistencia: turno.asistencia || null
                        });
                    }
                }
                for (const sobreturno of agenda.sobreturnos || []) {
                    // Con una sola consulta busca todas las agendas que contienen esos turnos, tanto en los bloques normales como en los sobreturnos.
                    turnosPorId.set(String(sobreturno._id), {
                        encontrado: true,
                        id: String(sobreturno._id),
                        idAgenda: String(agenda._id),
                        tipoTurno: 'sobreturno',
                        asistencia: sobreturno.asistencia || null
                    });
                }
            }
        }

        // Armamos un mapa idTurno -> info para resolver cada prestacion en O(1), sin volver a consultar. Lo mismo para sobreturnos, con tipoTurno: 'sobreturno'
        const data = items.map((prestacion: IPrestacionDoc) => {
            const turnoId = prestacion.solicitud?.turno ? String(prestacion.solicitud.turno) : null;
            return {
                ...prestacion.toJSON(),
                turnoInfo: turnoId ? (turnosPorId.get(turnoId) || { encontrado: false, id: turnoId }) : null
            };
        });

        return res.json({ items: data, hasMore });
    } catch (err) {
        return next(err);
    }
});

// El detalle de la molécula solo puede ser consultado por usuarios con el permiso específico.
const authorizeDetalleSolicitud = async (req: Request, res, next) =>
    Auth.authorizeByToken(req, res, next, ['solicitudes:verDetalles']);

router.get('/prestaciones/solicitudes/:id/detalle', authorizeDetalleSolicitud, asyncHandler(async (req: any, res, next) => {
    const solicitud = await getDetalleSolicitud(req.params.id);
    if (!solicitud) {
        return next(404);
    }
    return res.json(solicitud);
}));

router.get('/prestaciones/:id', asyncHandler(async (req: any, res, next) => {
    const prestacion = await Prestacion.findById(req.params.id);
    if (prestacion) {
        return res.json(prestacion);
    }
    return next(404);
}));

router.get('/prestaciones', async (req: any, res, next) => {
    let query;
    if (req.query.estado) {
        const estados = (typeof req.query.estado === 'string') ? [req.query.estado] : req.query.estado;
        query = Prestacion.find({
            'estadoActual.tipo': { $in: estados },
        });
    } else {
        query = Prestacion.find({}); // Trae todos
    }

    if (req.query.sinEstado) {
        if (Array.isArray(req.query.sinEstado)) {
            query.where('estados.tipo').nin(req.query.sinEstado);

        } else {
            query.where('estados.tipo').ne(req.query.sinEstado);
        }
    }
    if (req.query.fechaDesde) {
        query.where('ejecucion.fecha').gte(moment(req.query.fechaDesde).startOf('day').toDate() as any);
    }
    if (req.query.fechaHasta) {
        query.where('ejecucion.fecha').lte(moment(req.query.fechaHasta).endOf('day').toDate() as any);
    }
    if (req.query.idProfesional) {
        query.where('solicitud.profesional.id').equals(req.query.idProfesional);
    }
    if (req.query.idPaciente) {
        let paciente = await PacienteCtr.findById(req.query.idPaciente);
        if (paciente.idPacientePrincipal) {
            paciente = await PacienteCtr.findById(paciente.idPacientePrincipal);
        }
        if (paciente) {
            query.where('paciente.id').in(paciente.vinculos);
        }
    }
    if (req.query.idPrestacionOrigen) {
        query.where('solicitud.prestacionOrigen').equals(req.query.idPrestacionOrigen);
    }
    if (req.query.conceptId) {
        query.where('solicitud.tipoPrestacion.conceptId').equals(req.query.conceptId);
    }
    if (req.query.turnos) {
        query.where('solicitud.turno').in(req.query.turnos);
    }

    if (req.query.conceptsIdEjecucion) {
        query.where('ejecucion.registros.concepto.conceptId').in(req.query.conceptsIdEjecucion);
    }

    if (req.query.solicitudDesde) {
        query.where('solicitud.fecha').gte(moment(req.query.solicitudDesde).startOf('day').toDate() as any);
    }

    if (req.query.solicitudHasta) {
        query.where('solicitud.fecha').lte(moment(req.query.solicitudHasta).endOf('day').toDate() as any);
    }


    if (req.query.tienePrestacionOrigen !== undefined) {
        if (req.query.tienePrestacionOrigen === true) {
            query.where('solicitud.prestacionOrigen').ne(null);
        }
        if (req.query.tienePrestacionOrigen === false) {
            query.where('solicitud.prestacionOrigen').equals(null);
        }
    }


    if (req.query.tieneTurno !== undefined) {
        if (req.query.tieneTurno === true) {
            query.where('solicitud.turno').ne(null);
        }
        if (req.query.tieneTurno === false) {
            query.where('solicitud.turno').equals(null);
        }
    }

    if (req.query.tipoPrestaciones) {
        const tipoPrestacion = req.query.tipoPrestaciones;
        let compare = {};
        if (Array.isArray(tipoPrestacion)) {
            compare = { $in: tipoPrestacion };
        } else {
            if (tipoPrestacion.match(/^(\d)*$/)) {
                compare = { $eq: tipoPrestacion };
            } else {
                const conceptos = await SnomedCtr.getConceptByExpression(tipoPrestacion);
                compare = { $in: conceptos.map(c => c.conceptId) };
            }
        }
        query.where({ 'solicitud.tipoPrestacion.conceptId': compare });
    }

    // HUDS parcial: filtra las prestaciones del paciente según el permiso de tipo de prestación de solicitudes
    let conceptosPermitidosHuds: Set<string> = null;
    if (req.query.hudsToken && aplicarFiltroHudsSolicitudes(req)) {
        const hudsTipoPrestaciones = Auth.getPermissions(req, 'huds:visualizacionParcialHuds:tipoPrestacion:?');
        query.where({ 'solicitud.tipoPrestacion.id': { $in: hudsTipoPrestaciones.map(id => Types.ObjectId(id)) } });
        conceptosPermitidosHuds = await obtenerConceptosPermitidosHuds(req);
    }

    if (req.query.organizacion) {
        query.where('solicitud.organizacion.id').equals(req.query.organizacion);
    }
    if (req.query.ambitoOrigen) {
        query.where('solicitud.ambitoOrigen').equals(req.query.ambitoOrigen);
    }

    if (req.query.efectorRestringido) {
        query.where('ejecucion.organizacion.id').equals(req.query.efectorRestringido);
    }

    // Ordenar por fecha de solicitud
    if (req.query.ordenFecha) {
        query.sort({ 'solicitud.fecha': -1 });
    } else if (req.query.ordenFechaEjecucion) {
        query.sort({ 'ejecucion.fecha': -1 });
    }

    if (req.query.limit) {
        query.limit(parseInt(req.query.limit, 10));
    }

    if (req.query.id) {
        query.where('_id').equals(req.query.id);
    }

    query.exec((err, data) => {
        if (err) {
            return next(err);
        }
        if (req.params.id && !data) {
            return next(404);
        }
        if (data) {
            const profesional = Auth.getProfesional(req);
            const profesionalId = profesional && profesional.id && profesional.id.toString();
            for (let i = 0; i < data.length; i++) {
                if (conceptosPermitidosHuds) {
                    filtrarSolicitudesHuds(data[i], conceptosPermitidosHuds);
                }
                let profId = false;
                if (data[i].solicitud.profesional && data[i].solicitud.profesional.id) {
                    profId = data[i].solicitud.profesional.id.toString();
                }
                const registros = data[i].ejecucion.registros;
                if (registros) {
                    for (let j = 0; j < registros.length; j++) {
                        const privacy = registros[j].privacy || { scope: 'public' };
                        if (privacy.scope !== 'public' && profesionalId !== profId) {
                            switch (privacy.scope) {
                                case 'private':
                                    registros.splice(j, 1);
                                    j--;
                                    break;
                                case 'termOnly':
                                    registros[j].valor = 'El contenido de este registro sólo puede ser visualizado por el profesional que lo registró.';
                                    registros[j].registros = [];
                                    break;
                            }
                        }
                    }
                }
            }
        }
        res.json(data);
    });
});

router.post('/prestaciones', async (req, res, next) => {
    try {
        const dto = parseDate(JSON.stringify(req.body));

        if (dto.inicio === 'top') {
            updateRegistroHistorialSolicitud(dto.solicitud, { op: 'creacion' });
        }

        const estado = dto.estados[dto.estados.length - 1].tipo;

        if (dto.solicitud.turno && estado !== 'modificada' && !dto.groupId) {
            const prestacionIniciada = await Prestacion.count({ 'solicitud.turno': dto.solicitud.turno, 'estadoActual.tipo': { $ne: 'modificada' } });
            if (prestacionIniciada > 0) {
                return next('ya_iniciada');
            }
        }

        const prestacion: any = new Prestacion(dto);
        Auth.audit(prestacion, req);
        await prestacion.save();
        res.json(prestacion);

        EventCore.emitAsync('rup:prestacion:create', prestacion);
        if (prestacion.estadoActual.tipo === 'ejecucion') {
            EventCore.emitAsync('rup:prestacion:ejecucion', prestacion);
        }

    } catch (err) {
        return next('No fue posible crear la prestación');
    }
});

/**
 * Mergea registros nuevos con existentes, preservando datos de auditoría
 *
 * @param registrosExistentes - Registros actuales en la base de datos
 * @param registrosNuevos - Registros que vienen en el request
 * @returns Registros mergeados con auditoría preservada
 */

function mergeRegistrosPreservandoAuditoria(
    registrosExistentes: any[],
    registrosNuevos: any[]
): any[] {
    if (!registrosExistentes?.length) {
        return registrosNuevos;
    }
    if (!registrosNuevos?.length) {
        return registrosExistentes;
    }

    const existentesMap = new Map<string, any>(
        registrosExistentes
            .filter(r => r._id)
            .map(r => [r._id.toString(), r])
    );

    return registrosNuevos.map(regNuevo => {
        const idNuevo = regNuevo._id?.toString() || regNuevo.id?.toString();
        const regExistente = idNuevo ? existentesMap.get(idNuevo) : null;

        // 🔹 Registro completamente nuevo
        if (!regExistente) {
            return regNuevo;
        }

        // 🔹 Comparación profunda para detectar si hubo cambios reales
        const valorIgual =
            JSON.stringify(regExistente.valor) === JSON.stringify(regNuevo.valor);

        const subRegistrosIguales =
            JSON.stringify(regExistente.registros || []) ===
            JSON.stringify(regNuevo.registros || []);

        // 🔹 No hubo cambios → devolver registro original (preserva auditoría)
        if (valorIgual && subRegistrosIguales) {
            return regExistente;
        }

        // 🔹 Hubo cambios → merge preservando auditoría original
        const registroMergeado: any = {
            ...regNuevo,
            createdAt: regExistente.createdAt,
            createdBy: regExistente.createdBy
        };

        // 🔹 Merge recursivo de subregistros
        if (regNuevo.registros?.length && regExistente.registros?.length) {
            registroMergeado.registros = mergeRegistrosPreservandoAuditoria(
                regExistente.registros,
                regNuevo.registros
            );
        }

        return registroMergeado;
    });
}

/**
 * Actualiza la lista de profesionales que han registrado en esta prestación
 *
 * @param prestacion - Prestación a actualizar
 * @param profesional - Profesional actual que está registrando
 */
function actualizarProfesionalesRegistrantes(prestacion: any, profesional: any) {
    if (!prestacion.profesionalesRegistrantes) {
        prestacion.profesionalesRegistrantes = [];
    }

    const yaExiste = prestacion.profesionalesRegistrantes.some(
        (prof: any) => prof.id && prof.id.toString() === profesional.id.toString()
    );

    if (!yaExiste) {
        prestacion.profesionalesRegistrantes.push({
            id: profesional.id,
            nombreCompleto: profesional.nombreCompleto,
            nombre: profesional.nombre,
            apellido: profesional.apellido,
            documento: profesional.documento
        });
    }
}

router.patch('/prestaciones/:id', (req: Request, res, next) => {
    Prestacion.findById(req.params.id, async (err, data: any) => {
        if (err) {
            return next(err);
        }
        req.body = parseDate(JSON.stringify(req.body));

        if (data.inicio === 'top') {
            updateRegistroHistorialSolicitud(data.solicitud, req.body);
        }

        switch (req.body.op) {
            case 'paciente':
                if (req.body.paciente) {
                    data.paciente = req.body.paciente;
                }
                break;
            case 'estadoPush':
                if (req.body.estado) {
                    // SI LA SOLICITUD FUE ANULADA NO SE PUEDE REALIZAR OTRA OPERACION
                    if (data.estadoActual.tipo === 'anulada') {
                        return next('Prestación anulada, no se puede modificar su estado.');
                    }
                    // SI EL TURNO YA FUE DADO NO SE PUEDE ANULAR
                    if (data.solicitud.turno && req.body.estado.tipo === 'anulada') {
                        return next('Ya se asigno un turno para la prestación, no se puede anular la solicitud.');
                    }
                    if (data.estados[data.estados.length - 1].tipo === 'validada') {
                        return next('Prestación validada, no se puede volver a validar.');
                    }
                    if (req.body.estado.tipo === 'anulada') {
                        EventCore.emitAsync('rup:prestacion:anular', data);
                        if (data.inicio !== 'top') {
                            const prestacion = await saveEnHistorial(data, req.body.estado, req);
                            await Prestacion.findOneAndRemove({ _id: data._id });
                            return res.json(prestacion);
                        }
                    }
                    if (req.body.estado.tipo === 'rechazada') {
                        data.solicitud.organizacion = req.body.organizacion;
                    }
                    if (req.body.estado.tipo === 'auditoria') {
                        delete data.solicitud.registros[0].valor.solicitudPrestacion.prioridad;
                        data.solicitud.registros[0].markModified('valor');
                    }
                    data.estados.push(req.body.estado);
                    if (req.body.estado.tipo === 'asignada') {
                        if (req.body.profesional) {
                            data.solicitud.profesional = req.body.profesional;
                        }
                    } else if (req.body.estado.tipo === 'ejecucion' && !data.solicitud.profesional.id) { // si se ejecuta una solicitud que viene de rup sin profesional, se lo setea por defecto
                        data.solicitud.profesional = Auth.getProfesional(req);
                    }
                }
                if (req.body.registros) {
                    // Usar merge para preservar datos de auditoría de registros existentes
                    data.ejecucion.registros = mergeRegistrosPreservandoAuditoria(
                        data.ejecucion.registros,
                        req.body.registros
                    );

                    // Actualizar lista de profesionales que registran
                    const profesionalQueRegistra = Auth.getProfesional(req);
                    if (profesionalQueRegistra) {
                        actualizarProfesionalesRegistrantes(data, profesionalQueRegistra);
                    }
                }
                if (req.body.ejecucion?.fecha) {
                    data.ejecucion.fecha = req.body.ejecucion.fecha;
                }
                if (req.body.ejecucion?.organizacion) {
                    data.ejecucion.organizacion = req.body.ejecucion.organizacion;
                }
                if (req.body.prioridad) {
                    data.solicitud.registros[0].valor.solicitudPrestacion.prioridad = req.body.prioridad;
                    data.solicitud.registros[0].markModified('valor');
                }
                if (req.body.solicitud?.tipoPrestacion) {
                    data.solicitud.tipoPrestacion = req.body.solicitud.tipoPrestacion;
                }

                break;
            case 'romperValidacion':
                if (data.estadoActual.tipo !== 'validada') {
                    return next('Para poder romper la validación, primero debe validar la prestación.');
                }
                if (!req.body.desdeInternacion) {
                    const puedeValidar = Auth.check(req, 'rup:validacion:' + data.solicitud.tipoPrestacion.id);
                    if (!puedeValidar) {
                        return next('No tiene permisos para romper la validación de esta prestación.');
                    }
                }
                let fueraDePlazo = false;
                try {
                    fueraDePlazo = await estaFueraDePlazoRomperValidacion(data);
                } catch (error) {
                    return next(error);
                }
                if (fueraDePlazo) {
                    return next('El tiempo para romper la validación ha vencido.');
                }
                const estadoModificada = {
                    tipo: 'modificada',
                    idOrigenModifica: data.id
                };
                const prestacionOld = await saveEnHistorial(data, estadoModificada, req);
                data.estados.push({
                    tipo: 'ejecucion',
                    idOrigenModifica: prestacionOld.id
                });
                break;
            case 'registros':
                if (req.body.registros && data.estadoActual.tipo !== 'validada') {
                    // Usar merge para preservar datos de auditoría de registros existentes
                    data.ejecucion.registros = mergeRegistrosPreservandoAuditoria(
                        data.ejecucion.registros,
                        req.body.registros
                    );

                    // Actualizar lista de profesionales que registran
                    const profesionalQueRegistra = Auth.getProfesional(req);
                    if (profesionalQueRegistra) {
                        actualizarProfesionalesRegistrantes(data, profesionalQueRegistra);
                    }

                    if (req.body.solicitud) {
                        data.solicitud = req.body.solicitud;
                    }
                    if (req.body.paciente) {
                        data.paciente = req.body.paciente;
                    }
                } else {
                    return next('Esta prestación ya ha sido validada.');
                }
                break;
            case 'informeIngreso':
                if (req.body.informeIngreso) {
                    data.ejecucion.registros[0].valor.informeIngreso = req.body.informeIngreso;
                    data.ejecucion.registros[0].markModified('valor');
                }
                break;
            case 'asignarTurno':
                if (req.body.idTurno) {
                    data.solicitud.turno = req.body.idTurno;
                }
                break;
            case 'desasociarTurno':
                data.solicitud.turno = null;
                const prestation_back = await saveEnHistorial(data, { tipo: 'anulada' }, req);
                EventCore.emitAsync('rup:prestacion:anular', data);
                await Prestacion.findOneAndRemove({ _id: data._id });
                const agenda: any = await Agenda.findById({ _id: req.body.idAgenda });
                if (agenda) {
                    if (req.body.tipoTurno === 'turno') {
                        for (const bloque of agenda.bloques) {
                            const turno = bloque.turnos.find(t => t._id.toString() === req.body.idTurno);
                            if (turno) {
                                turno.asistencia = undefined;
                                turno.horaAsistencia = undefined;
                                break;
                            };
                        }
                    } else {
                        const index = agenda.sobreturnos.findIndex(st => st._id.toString() === req.body.idTurno);
                        if (index > -1) {
                            agenda.sobreturnos[index].asistencia = undefined;
                            agenda.sobreturnos[index].horaAsistencia = undefined;
                        }
                    }
                    Auth.audit(agenda, req);
                    await agenda.save();
                }
                return res.json(prestation_back);

            case 'referir':
                if (req.body.estado) {
                    data.estados.push({ tipo: 'auditoria', fecha: new Date() });
                }
                data.solicitud.profesional = req.body.profesional;
                data.solicitud.organizacion = req.body.organizacion;
                data.solicitud.tipoPrestacion = req.body.tipoPrestacion;
                break;
            case 'citar':
                data.estados.push(req.body.estado);
                data.solicitud.profesional = null;
                break;
            case 'devolver':
                data.estados.push({ tipo: 'auditoria', fecha: new Date() });
                data.solicitud.profesional = null;
                break;
            case 'notificar':
                try {
                    await Auth.audit(data, req);
                    return res.json(await data.save());
                } catch (error) {
                    next(error);
                }
                break;
            case 'periodosCensables':
                data.periodosCensables = req.body.periodosCensables;
                // Usar merge para preservar datos de auditoría de registros existentes
                data.ejecucion.registros = mergeRegistrosPreservandoAuditoria(
                    data.ejecucion.registros,
                    req.body.registros
                );

                // Actualizar lista de profesionales que registran
                const profesionalActual = Auth.getProfesional(req);
                if (profesionalActual) {
                    actualizarProfesionalesRegistrantes(data, profesionalActual);
                }
                break;
            default:
                return next(500);
        }

        try {
            await Auth.audit(data, req);
            const prestacion = await data.save();
            if (data.paciente) {
                AppCache.clear(`huds-${data.paciente.id}`);
            }
            if (req.body.estado?.tipo === 'validada') {

                // obtener todas las recetas que se generaron en la prestacion y crear las recetas auxiliares correspondientes
                generarPrecargaReceta(prestacion, prestacion.getRegistros(), req);
                EventCore.emitAsync('rup:prestacion:validate', data);

                // buscarYCrearSolicitudes y saveTurnoProfesional se hace acá para obtener datos del REQ a futuro se debería asociar al EventCore
                buscarYCrearSolicitudes(prestacion, req);

                const turnoId = prestacion.solicitud.turno;
                if (turnoId) {
                    saveTurnoProfesional(turnoId, req.user.profesional);
                }
            }

            if (req.body.estado?.tipo === 'ejecucion') {
                EventCore.emitAsync('rup:prestacion:ejecucion', data);
            }

            // Actualizar conceptos frecuentes por profesional y tipo de prestacion
            if (req.body.registrarFrecuentes && req.body.registros) {
                const registros = prestacion.getRegistros();
                const dto = {
                    profesional: Auth.getProfesional(req),
                    tipoPrestacion: prestacion.solicitud.tipoPrestacion,
                    organizacion: prestacion.solicitud.organizacion,
                    frecuentes: registros
                };
                frecuentescrl.actualizarFrecuentes(dto).catch((errFrec) => {
                    // eslint-disable-next-line no-console
                    return console.error(errFrec);
                });

            }

            if (req.body.estado?.tipo === 'auditoria') {
                await prestacion.save();
            }

            if (req.body.op === 'romperValidacion') {
                const _prestacion = data;
                EventCore.emitAsync('rup:prestacion:romperValidacion', _prestacion);
            }
            res.json(prestacion);
        } catch (error) {
            return next(error);
        }
    });
});

router.get('/prestaciones/:id/pacs', async (req, res, next) => {
    const prestacion: any = await Prestacion.findById(req.params.id);
    if (prestacion) {
        const url = await getVisualizadorURL(prestacion);
        if (url) {
            return res.redirect(url);
        }
    }
    return next(404);
});


export = router;


EventCore.on('rup:prestacion:validate', async (prestacion) => {
    if (!prestacion.paciente?.id || prestacion.paciente?.obraSocial?.nombre) {
        return;
    }
    if (prestacion.solicitud.turno) {
        const { turno } = await getTurnoById(prestacion.solicitud.turno);
        if (turno) {
            const os = Array.isArray(turno.paciente.obraSocial) ? turno.paciente.obraSocial[0] : turno.paciente.obraSocial;
            prestacion.paciente.obraSocial = os;
        }
    } else {
        const os = await getObraSocial(prestacion.paciente);
        prestacion.paciente.obraSocial = os[0];
    }
    const user = Auth.getUserFromResource(prestacion);
    Auth.audit(prestacion, user as any);
    await prestacion.save();
});

EventCore.on('rup:prestacion:validate', async (prestacion: IPrestacionDoc) => {
    const elementosRUPSet = await elementosRUPAsSet();
    const elementoRUPPrestacion = elementosRUPSet.getByConcept(prestacion.solicitud.tipoPrestacion);
    if (elementoRUPPrestacion) {
        if (elementoRUPPrestacion?.dispatch) {
            elementoRUPPrestacion.dispatch.forEach(hook => {
                if (hook.method === 'validar-prestacion') {
                    EventCore.emitAsync(hook.event, prestacion);
                }
            });
        }
    }
    const registros = prestacion.getRegistros(true);
    const tags = {};
    for (const reg of registros) {
        if (reg.elementoRUP) {
            const elemento = elementosRUPSet.getByID(reg.elementoRUP);
            if (elemento && elemento.dispatch) {
                elemento.dispatch.forEach(hook => {
                    if (hook.method === 'validar-prestacion') {
                        EventCore.emitAsync(hook.event, { prestacion, registro: reg });
                    }
                });
            }
            if (elemento && elemento.tags) {
                elemento.tags.forEach(tag => {
                    tags[tag] = true;
                });
            }
        }
    }
    await Prestacion.updateOne({ _id: prestacion.id }, { $set: { tags } });
});

EventCore.on('rup:prestacion:romperValidacion', async (prestacion: IPrestacionDoc) => {
    const elementosRUPSet = await elementosRUPAsSet();
    const elementoRUPPrestacion = elementosRUPSet.getByConcept(prestacion.solicitud.tipoPrestacion);

    if (elementoRUPPrestacion?.dispatch) {
        elementoRUPPrestacion.dispatch.forEach(hook => {
            if (hook.method === 'romper-validacion') {
                EventCore.emitAsync(hook.event, prestacion);
            }
        });
    }

    const registros = prestacion.getRegistros(true);

    for (const reg of registros) {
        if (reg.elementoRUP) {

            const elemento = elementosRUPSet.getByID(reg.elementoRUP);
            if (elemento?.dispatch) {
                elemento.dispatch.forEach(hook => {
                    if (hook.method === 'romper-validacion') {
                        EventCore.emitAsync(hook.event, { prestacion, registro: reg });
                    }
                });
            }
        }
    }
});


