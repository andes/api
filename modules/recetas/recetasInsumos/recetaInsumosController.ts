import * as moment from 'moment';
import { Types } from 'mongoose';
import { Auth } from '../../../auth/auth.class';
import { RecetaInsumo } from './receta-insumo.schema';
import { RecetaControl } from '../receta-control-schema';
import { getDatosPrescripcion, buildCodigoQuery } from '../recetas.helpers';
import { createLog, informarLog, updateLog } from '../recetaLogs';
import { ParamsIncorrect, RecetaNotFound, RecetaNotEdit } from '../recetas.error';
import { Paciente } from '../../../core-v2/mpi/paciente/paciente.schema';
import { Profesional } from '../../../core/tm/schemas/profesional';
import { getProfesionActualizada, generarIdSecuencial } from '../recetasController';
import { getReceta } from '../services/receta';

export async function buscarRecetasInsumos(req) {
    const options: any = {};
    const params = req.params.id ? req.params : req.query;
    const fechaVencimiento = moment().subtract(30, 'days').startOf('day').toDate();
    const pacienteId = params.pacienteId || null;
    const documento = params.documento || null;
    const sexo = params.sexo || null;
    const user = req.user || {};
    try {
        if (params.id && !Types.ObjectId.isValid(params.id)) {
            throw new ParamsIncorrect();
        }
        if (pacienteId && !Types.ObjectId.isValid(pacienteId)) {
            throw new ParamsIncorrect();
        }
        if (!params.id && !params.idRegistro && !pacienteId && (!documento || !sexo)) {
            throw new ParamsIncorrect();
        }
        const paramMap = {
            id: '_id',
            pacienteId: 'paciente.id',
            documento: 'paciente.documento',
            sexo: 'paciente.sexo',
            tipo: 'insumo.tipo',
            idRegistro: 'idRegistro'
        };
        Object.keys(paramMap).forEach(key => {
            if (params[key]) {
                options[paramMap[key]] = key === 'id' ? Types.ObjectId(params[key]) : params[key];
            }
        });

        if (params.estadoDispensa) {
            const estadoDispensaArray = params.estadoDispensa.replace(/ /g, '').split(',');
            options['estadoDispensaActual.tipo'] = { $in: estadoDispensaArray };
        }

        const estadoArray = params.estado ? params.estado.replace(/ /g, '').split(',') : [];
        const fechaFin = params.fechaFin ? moment(params.fechaFin).endOf('day').toDate() : moment().endOf('day').toDate();
        const fechaInicio = params.fechaInicio ? moment(params.fechaInicio).startOf('day').toDate() : moment(fechaFin).subtract(1, 'years').startOf('day').toDate();

        if (estadoArray.length) {
            const optPendientes = {};
            const optVigentes = {};
            const optOtros = {};
            // Para recetas pendientes sin filtro de fechas, limitar a próximos 10 días
            const includePendiente = estadoArray.includes('pendiente');
            if (includePendiente) {
                optPendientes['fechaRegistro'] = {
                    $gte: fechaInicio,
                    $lte: params.fechaFin ? fechaFin : moment().add(10, 'days').endOf('day').toDate()
                };
                optPendientes['estadoActual.tipo'] = 'pendiente';
            }
            // Para recetas vigentes sin filtro de fechas, limitar a 30 días atrás
            const includeVigente = estadoArray.includes('vigente');
            if (includeVigente) {
                const fInicio = params.fechaInicio ? fechaInicio : fechaVencimiento;
                optVigentes['fechaRegistro'] = params.fechaFin ? { $gte: fInicio, $lte: fechaFin } : { $gte: fInicio };
                optVigentes['estadoActual.tipo'] = 'vigente';
            }
            const includeOtros = estadoArray.filter(e => e !== 'pendiente' && e !== 'vigente');
            if (includeOtros.length) {
                optOtros['fechaRegistro'] = { $gte: fechaInicio, $lte: fechaFin };
                optOtros['estadoActual.tipo'] = { $in: includeOtros };
            }
            options['$or'] = [optPendientes, optVigentes, optOtros].filter(o => o.hasOwnProperty('estadoActual.tipo'));
        } else {
            options['estadoActual.tipo'] = { $nin: ['eliminada'] };
            if (user.type === 'app-token') {
                options['fechaRegistro'] = { $gte: fechaInicio, $lte: fechaFin };
            }
        }

        if (Object.keys(options).length === 0) {
            throw new ParamsIncorrect();
        }

        let recetasInsumos: any = await RecetaInsumo.find(options);

        if (user.type === 'app-token') {
            const sistema = user.app.nombre.toLowerCase();
            recetasInsumos = sistema ? await registrarAppNotificadas(req, recetasInsumos, sistema) : [];
        }

        return recetasInsumos;
    } catch (err) {
        await informarLog.error('buscarRecetasInsumos', { params, options }, err, req);
        return err;
    }
}

export async function create(req) {
    const pacienteRecetar = req.body.paciente;
    const profRecetar = req.body.profesional;
    const dataRecetaInsumo = {
        insumo: req.body.insumo,
        idPrestacion: req.body.idPrestacion,
        idRegistro: req.body.idRegistro || req.body.idPrestacion,
        fechaRegistro: null,
        fechaPrestacion: null,
        paciente: null,
        profesional: null,
        organizacion: req.body.organizacion,
        diagnostico: null,
        origenExterno: null
    };
    try {
        dataRecetaInsumo.fechaRegistro = dataRecetaInsumo.fechaRegistro ? moment(dataRecetaInsumo.fechaRegistro).toDate() : moment().toDate();
        dataRecetaInsumo.fechaPrestacion = dataRecetaInsumo.fechaPrestacion ? dataRecetaInsumo.fechaPrestacion : dataRecetaInsumo.fechaRegistro;
        const codigosInsumo = req.body.insumo?.generico?.codigo || req.body.insumo?.codigo || [];
        const insumoIncompleto = !req.body.insumo || (!req.body.insumo.concepto?.conceptId && !req.body.insumo.generico?.id && !req.body.insumo.id && !codigosInsumo.length);
        dataRecetaInsumo.origenExterno = {
            id: req.body.origenExterno?.id || '',
            app: req.user.app?.nombre.toLowerCase() || '',
            fecha: req.body.origenExterno?.fecha ? new Date(req.body.origenExterno.fecha) : dataRecetaInsumo.fechaRegistro,
        };
        if (insumoIncompleto) {
            throw new ParamsIncorrect('Faltan datos del insumo');
        } else {
            const query: any = {
                idRegistro: dataRecetaInsumo.idRegistro
            };
            const queryCodigo = buildCodigoQuery(codigosInsumo);
            if (queryCodigo) {
                query['insumo.codigo'] = queryCodigo;
            } else if (dataRecetaInsumo.insumo.generico?.id || dataRecetaInsumo.insumo.id) {
                query['insumo.id'] = dataRecetaInsumo.insumo.generico?.id || dataRecetaInsumo.insumo.id;
            } else if (dataRecetaInsumo.insumo.generico?.nombre || dataRecetaInsumo.insumo.nombre) {
                query['insumo.nombre'] = dataRecetaInsumo.insumo.generico?.nombre || dataRecetaInsumo.insumo.nombre;
            } else if (dataRecetaInsumo.insumo.concepto?.conceptId) {
                query['insumo.concepto.conceptId'] = dataRecetaInsumo.insumo.concepto.conceptId;
            }
            const recetaInsumo = await RecetaInsumo.findOne(query);
            if (recetaInsumo) {
                throw new ParamsIncorrect('Receta de insumo ya registrada');
            }
        }
        if (!req.body.idPrestacion || !dataRecetaInsumo.organizacion) {
            throw new ParamsIncorrect('Faltan datos de la receta de insumo');
        }
        if (!pacienteRecetar || !pacienteRecetar.id) {
            throw new ParamsIncorrect('Faltan datos del paciente');
        } else {
            const pacienteAndes: any = await Paciente.findById(pacienteRecetar.id);
            if (!pacienteAndes) {
                throw new ParamsIncorrect('Paciente no encontrado');
            } else {
                pacienteAndes.obraSocial = (!pacienteRecetar.obraSocial) ? null :
                    {
                        origen: pacienteRecetar.obraSocial.otraOS ? 'RECETAR' : 'PUCO',
                        nombre: pacienteRecetar.obraSocial.nombre,
                        financiador: pacienteRecetar.obraSocial.nombre,
                        codigoPuco: pacienteRecetar.obraSocial.codigoPuco || null,
                        numeroAfiliado: pacienteRecetar.obraSocial.numeroAfiliado || null
                    };
            }
            dataRecetaInsumo.paciente = pacienteAndes;
        }
        if (!profRecetar || !profRecetar.id) {
            throw new ParamsIncorrect('Faltan datos del profesional');
        } else {
            const profAndes = await Profesional.findById(profRecetar.id);
            if (!profAndes) {
                throw new ParamsIncorrect('Profesional no encontrado');
            }
            const { profesionGrado, matriculaGrado, especialidades } = await getProfesionActualizada(profAndes);
            dataRecetaInsumo.profesional = {
                _id: profAndes._id,
                id: profAndes._id,
                nombre: profAndes.nombre,
                apellido: profAndes.apellido,
                documento: profAndes.documento,
                profesion: profesionGrado,
                especialidad: especialidades,
                matricula: matriculaGrado
            };
        }
        const recetasCreadas: any = await crearRecetaInsumo(dataRecetaInsumo, req);

        return recetasCreadas;
    } catch (err) {
        createLog.error('create', { dataRecetaInsumo, pacienteRecetar, profRecetar }, err, req);
        return err;
    }
}

export async function crearRecetaInsumo(dataRecetaInsumo, req) {
    const insumo = dataRecetaInsumo.insumo;
    const tratamientoProlongado: Boolean = insumo.tratamientoProlongado && insumo.tiempoTratamiento && insumo.tiempoTratamiento.id !== null;
    const cantRecetas = (tratamientoProlongado) ? parseInt(insumo.tiempoTratamiento.id, 10) : 1;
    const obraSocialAux = (insumo.obraSocial !== undefined)
        ? insumo.obraSocial
        : (dataRecetaInsumo.paciente?.obraSocial || null);
    const obraSocialFinal = (obraSocialAux && obraSocialAux.nombre !== 'Sin obra social') ? obraSocialAux : null;
    const recetas = [];
    let recetaInsumo;
    for (let i = 0; i < cantRecetas; i++) {
        try {
            const insumoId = insumo.generico?.id || insumo.id;
            const codigosInsumo = insumo.generico?.codigo || insumo.codigo || [];
            const queryExistente: any = {
                idPrestacion: dataRecetaInsumo.idPrestacion,
                idRegistro: dataRecetaInsumo.idRegistro,
                'insumo.ordenTratamiento': i
            };
            const queryCodigo = buildCodigoQuery(codigosInsumo);
            if (queryCodigo) {
                queryExistente['insumo.codigo'] = queryCodigo;
            } else if (insumoId) {
                queryExistente['insumo.id'] = insumoId;
            }

            const yaExiste = await RecetaInsumo.findOne(queryExistente);
            if (yaExiste) {
                recetas.push(yaExiste);
                continue;
            }

            recetaInsumo = new RecetaInsumo();
            recetaInsumo.idPrestacion = dataRecetaInsumo.idPrestacion;
            recetaInsumo.idRegistro = dataRecetaInsumo.idRegistro;
            const diag = insumo?.diagnostico;
            recetaInsumo.diagnostico = (typeof diag === 'string') ? { descripcion: diag } : diag;
            if (insumo.generico) {
                recetaInsumo.insumo = {
                    id: insumo.generico.id,
                    nombre: insumo.generico.nombre,
                    codigo: insumo.generico.codigo,
                    tipo: insumo.generico.tipo,
                    tratamientoProlongado,
                    tiempoTratamiento: tratamientoProlongado ? insumo.tiempoTratamiento : null,
                    ordenTratamiento: i,
                    cantidad: insumo.cantidad,
                    especificacion: insumo.especificacion
                };
            } else {
                recetaInsumo.insumo = {
                    ...insumo,
                    tratamientoProlongado,
                    tiempoTratamiento: tratamientoProlongado ? insumo.tiempoTratamiento : null,
                    ordenTratamiento: i
                };
            }
            recetaInsumo.estados = i < 1 ? [{ tipo: 'vigente' }] : [{ tipo: 'pendiente' }];
            recetaInsumo.estadosDispensa = [{ tipo: 'sin-dispensa', fecha: moment().toDate() }];
            const pacienteClone = dataRecetaInsumo.paciente?.toObject
                ? dataRecetaInsumo.paciente.toObject()
                : JSON.parse(JSON.stringify(dataRecetaInsumo.paciente || {}));
            recetaInsumo.paciente = pacienteClone;
            recetaInsumo.paciente.obraSocial = obraSocialFinal;
            recetaInsumo.paciente.id = dataRecetaInsumo.paciente.id || dataRecetaInsumo.paciente._id;
            recetaInsumo.profesional = dataRecetaInsumo.profesional;
            recetaInsumo.profesional._id = dataRecetaInsumo.profesional.id || dataRecetaInsumo.profesional._id;
            recetaInsumo.organizacion = dataRecetaInsumo.organizacion;
            recetaInsumo.fechaRegistro = moment(dataRecetaInsumo.fechaRegistro).add(i * 30, 'days').toDate();
            recetaInsumo.fechaPrestacion = moment(dataRecetaInsumo.fechaPrestacion).toDate();
            if (dataRecetaInsumo.origenExterno) {
                recetaInsumo.origenExterno = dataRecetaInsumo.origenExterno;
            }
            if (req.user) {
                Auth.audit(recetaInsumo, req as any);
            } else {
                recetaInsumo.audit(req);
            }
            await recetaInsumo.save();
            recetas.push(recetaInsumo);
        } catch (err) {
            createLog.error('crearRecetaInsumo', { dataRecetaInsumo }, err, req);
            return err;
        }
    }
    return recetas;
}

export async function buscarRecetasInsumosPorProfesional(req) {
    try {
        const profesionalId = req.params.id;
        const { estadoReceta, desde, hasta, origenExternoApp, excluirEstado } = req.query;
        if (!profesionalId || !Types.ObjectId.isValid(profesionalId)) {
            throw new ParamsIncorrect();
        }
        const filter: any = {
            $or: [
                { 'profesional.id': Types.ObjectId(profesionalId) },
                { 'profesional._id': Types.ObjectId(profesionalId) },
                { 'profesional.id': profesionalId },
                { 'profesional._id': profesionalId }
            ]
        };
        if (estadoReceta) {
            filter['estadoActual.tipo'] = estadoReceta;
        }
        if (desde || hasta) {
            filter['fechaRegistro'] = {};
            if (desde) {
                filter['fechaRegistro'].$gte = moment(desde).startOf('day').toDate();
            }
            if (hasta) {
                filter['fechaRegistro'].$lte = moment(hasta).endOf('day').toDate();
            }
        }
        if (origenExternoApp) {
            filter['origenExterno.app'] = origenExternoApp;
        }
        if (excluirEstado) {
            const estados = typeof excluirEstado === 'string'
                ? (excluirEstado as string).split(',').map((e: string) => e.trim())
                : Array.isArray(excluirEstado) ? excluirEstado : [excluirEstado];
            filter['estadoActual.tipo'] = { $nin: estados };
        }
        const recetasInsumos: any[] = await RecetaInsumo.find(filter);

        for (let i = 0; i < recetasInsumos.length; i++) {
            const rec = recetasInsumos[i];
            if ((!rec.paciente || !rec.paciente.documento) && rec.paciente?.id) {
                const p = await Paciente.findById(rec.paciente.id);
                if (p) {
                    rec.paciente = p;
                }
            }
        }

        return recetasInsumos;
    } catch (err) {
        await informarLog.error('buscarRecetasInsumosPorProfesional', { params: req.params, query: req.query }, err);
        return err;
    }
}

export async function suspender(recetaInsumoId, req) {
    const motivo = req.body.motivo;
    const observacion = req.body.observacion;
    const profesional = req.body.profesional;
    try {
        const recetaInsumo: any = await RecetaInsumo.findById(recetaInsumoId);
        if (!recetaInsumo) {
            throw new RecetaNotFound();
        }
        const query: any = {
            idRegistro: recetaInsumo.idRegistro,
            'estadoActual.tipo': { $nin: ['vencida', 'finalizada'] }
        };
        const queryCodigo = buildCodigoQuery(recetaInsumo.insumo?.codigo);
        if (queryCodigo) {
            query['insumo.codigo'] = queryCodigo;
        } else if (recetaInsumo.insumo?.id) {
            query['insumo.id'] = recetaInsumo.insumo.id;
        } else if (recetaInsumo.insumo?.concepto?.conceptId) {
            query['insumo.concepto.conceptId'] = recetaInsumo.insumo.concepto.conceptId;
        } else if (recetaInsumo.insumo?.nombre) {
            query['insumo.nombre'] = recetaInsumo.insumo.nombre;
        }

        const recetasASuspender = await RecetaInsumo.find(query).sort({ fechaRegistro: -1 });

        if (recetasASuspender.length) {
            const recetasSuspender = recetasASuspender.filter((r: any) => (r.estadoActual.tipo === 'vigente') || (r.estadoDispensaActual?.tipo === 'dispensa-parcial' && r.estadoActual.tipo === 'pendiente'));
            const recetasEliminar = recetasASuspender.filter((r: any) => (!r.estadoDispensaActual || r.estadoDispensaActual?.tipo === 'sin-dispensa') && r.estadoActual.tipo === 'pendiente');
            if (recetasSuspender.length === 0 && recetasEliminar.length !== 0) {
                // en el tratamiento prolongado, al menos una receta debe quedar en estado suspendido
                const recetaSusp = recetasEliminar.pop();
                recetasSuspender.push(recetaSusp);
            }
            const recSusp = await Promise.all(await recetasInsumoUpdate(recetasSuspender, 'suspendida', motivo, observacion, profesional, req));

            const rec = recSusp.concat(await Promise.all(await recetasInsumoUpdate(recetasEliminar, 'eliminada', motivo, observacion, profesional, req)));

            try {

                const { tipo, identificador, nombre } = getDatosPrescripcion(recetaInsumo.insumo);
                const queryControl: any = {
                    idPrestacion: recetaInsumo.idPrestacion,
                    idRegistro: recetaInsumo.idRegistro,
                    identificador: { $in: identificador },
                    estado: { $in: ['pendiente', 'incompleto'] },
                    tipo
                };
                await RecetaControl.updateMany(
                    queryControl,
                    { $set: { estado: 'suspendido' } }
                );
            } catch (errCtrl) {
                updateLog.error('suspender:insumo:control', { recetaInsumoId, idRegistro: recetaInsumo.idRegistro }, errCtrl);
            }

            return rec;
        }
        return recetasASuspender;
    } catch (error) {
        updateLog.error('suspender', { motivo, observacion, profesional, recetaInsumoId }, error);
        return error;
    }
}

async function recetasInsumoUpdate(recetas, estado, motivo, observacion, profesional, req) {
    return recetas.map(async (receta: any) => {
        receta.estados.push({
            tipo: estado,
            motivo,
            observacion,
            profesional,
        });
        Auth.audit(receta, req);
        return await receta.save();
    });
}

export async function setEstadoDispensa(req, operacion, app) {
    const { recetaId } = req.body;
    const sistema = app || '';
    const dataDispensa = req.body.dispensa;
    try {
        if (!recetaId && sistema) {
            throw new ParamsIncorrect();
        }

        let recetaInsumo: any = await RecetaInsumo.findById(recetaId);
        if (!recetaInsumo) {
            throw new RecetaNotFound();
        }

        recetaInsumo = await dispensar(recetaInsumo, operacion, dataDispensa, sistema);

        Auth.audit(recetaInsumo, req);
        return await recetaInsumo.save();
    } catch (error) {
        await updateLog.error('setEstadoDispensaInsumo', { operacion, sistema, recetaId, dataDispensa }, error);
        return error;
    }
}

export async function dispensar(recetaInsumo, operacion, dataDispensa, sistema) {
    const operacionMap = {
        dispensar: 'dispensada',
        'dispensa-parcial': 'dispensa-parcial'
    };

    const tipoDispensa = operacionMap[operacion] || null;
    const idDispensaApp = dataDispensa.id;
    if (!tipoDispensa || !dataDispensa || !idDispensaApp) {
        throw new ParamsIncorrect();
    }
    // controlar que la dispensa no exista ya cargada en la receta
    const dispensaExistente = recetaInsumo.dispensa.find(d => d.idDispensaApp === idDispensaApp);
    if (!dispensaExistente) {
        const dispensa: any = { idDispensaApp };
        const tipo = (operacion === 'dispensar') ? 'finalizada' : recetaInsumo.estadoActual.tipo;
        const estadoReceta = { tipo };
        dispensa.fecha = dataDispensa.fecha ? moment(dataDispensa.fecha).toDate() : moment().toDate();
        let insumos = [];
        if (dataDispensa?.insumos?.length) {
            insumos = dataDispensa.insumos.map(ins => {
                const insumo: any = {};
                if (ins.insumo) {
                    insumo.insumo = ins.insumo || {};
                    insumo.descripcion = (ins.insumo.nombre || '') + (ins.cantidadEnvases || '');
                }
                insumo.unidades = ins.unidades || null;
                insumo.cantidad = ins.cantidad || null;
                insumo.cantidadEnvases = ins.cantidadEnvases || null;
                return insumo;
            });
            dispensa.insumos = insumos;
        }
        dispensa.organizacion = dataDispensa.organizacion || null;
        recetaInsumo.dispensa.push(dispensa);
        recetaInsumo.estados.push(estadoReceta);

        recetaInsumo.estadosDispensa.push({
            tipo: tipoDispensa,
            idDispensaApp,
            fecha: dispensa.fecha,
            sistema
        });
    }
    return recetaInsumo;
}

export async function actualizarAppNotificada(idReceta, sistema, req) {
    try {
        if (idReceta && Types.ObjectId.isValid(idReceta)) {
            const recetaInsumo: any = await RecetaInsumo.findById(idReceta);
            if (!recetaInsumo) {
                throw new RecetaNotFound();
            }
            const estadoActual = recetaInsumo.estadoActual.tipo;
            const estadoDispensa = recetaInsumo.estadoDispensaActual.tipo;
            if (estadoActual === 'vigente' && estadoDispensa === 'sin-dispensa') {
                const app = recetaInsumo.appNotificada.find(a => a.app === sistema);
                if (app) {
                    recetaInsumo.appNotificada = recetaInsumo.appNotificada.filter(a => a.app !== sistema);
                    Auth.audit(recetaInsumo, req);
                    await recetaInsumo.save();
                    await updateLog.info('sin-dispensar', { sistema, idReceta, recetaInsumo });
                    return recetaInsumo;
                } else {
                    throw new RecetaNotEdit(`${sistema.toUpperCase()} no puede marcar sin-dispensa una receta no consultada`);
                }
            } else {
                const motivo = {
                    'sin-dispensa': '',
                    'dispensa-parcial': ' con dispensa parcial',
                    dispensada: ' dispensada',
                };
                throw new RecetaNotEdit(`No se puede marcar sin-dispensar una receta ${estadoActual + motivo[estadoDispensa]}`);
            }
        }
    } catch (error) {
        await updateLog.error('actualizarAppNotificada', { sistema, idReceta }, error);
        return error;
    }
}

export async function cancelarDispensa(idReceta, dataDispensa, sistema, req) {
    try {
        const idDispensa = dataDispensa.idDispensa;
        const motivo = dataDispensa.motivo;
        const organizacion = dataDispensa.organizacion;
        const idValido = idReceta && Types.ObjectId.isValid(idReceta);
        if (idValido && idDispensa) {
            const recetaInsumo: any = await RecetaInsumo.findById(idReceta);
            if (!recetaInsumo) {
                throw new RecetaNotFound();
            }
            const estadoActual = recetaInsumo.estadoActual.tipo;
            const estadoDispensa = recetaInsumo.estadoDispensaActual.tipo;
            if (estadoDispensa !== 'sin-dispensa') {
                const tipo = (recetaInsumo.estadoActual.tipo === 'finalizada') ? await calcularEstadoReceta(recetaInsumo) : recetaInsumo.estadoActual.tipo;
                const estadoReceta = { tipo };
                recetaInsumo.estados.push(estadoReceta);

                recetaInsumo.dispensa = recetaInsumo.dispensa.filter(disp => disp.idDispensaApp !== idDispensa);
                const tipoDispensa = (recetaInsumo.dispensa.length) ? 'dispensa-parcial' : 'sin-dispensa';
                recetaInsumo.estadosDispensa.push({
                    tipo: tipoDispensa,
                    fecha: new Date(),
                    sistema,
                    cancelada: {
                        idDispensaApp: idDispensa,
                        motivo,
                        organizacion
                    }
                });

                recetaInsumo.appNotificada = recetaInsumo.appNotificada.filter(a => a.app !== sistema);
                Auth.audit(recetaInsumo, req);
                await recetaInsumo.save();
                await updateLog.info('cancelarDispensa', { sistema, idReceta, dataDispensa });
                return recetaInsumo;
            } else {
                throw new RecetaNotEdit(`No se puede cancelar dispensa de una receta ${estadoActual} no dispensada`);
            }
        } else {
            throw new ParamsIncorrect();
        }
    } catch (error) {
        await updateLog.error('cancelarDispensa', { sistema, idReceta, dataDispensa }, error);
        return error;
    }
}

export async function calcularEstadoReceta(recetaInsumo) {
    const today = moment();
    const fechaVencimiento = moment(recetaInsumo.fechaRegistro).add(30, 'days');
    if (today.isBefore(fechaVencimiento)) {
        return 'vigente';
    } else {
        return 'vencida';
    }
}

export async function consultarEstadoInsumo(recetaInsumo, sistema) {
    try {
        const pacienteId = recetaInsumo.paciente.id.toString();
        const recetaDisp = await getReceta(Types.ObjectId(recetaInsumo.id), Types.ObjectId(pacienteId), sistema);

        if (!recetaDisp) {
            return {
                success: false,
                recetaDisp: null
            };
        }

        const tipo = recetaDisp.tipoDispensaActual;
        const dispensada = ['dispensada', 'dispensa-parcial'].includes(tipo);

        return {
            success: true,
            recetaDisp,
            tipo,
            dispensada
        };
    } catch (error) {
        await informarLog.error('consultarEstadoInsumo', { recetaId: recetaInsumo.id, sistema }, error);
        return {
            success: false,
            error
        };
    }
}

async function registrarAppNotificadas(req, recetas, sistema) {
    let recetasPaciente = [];
    recetasPaciente = recetas.map(async receta => {
        let incluirReceta = true;
        const appN = { app: sistema, fecha: moment().toDate() };
        const arrayApps = receta.appNotificada || [];
        if (arrayApps.length) {
            let indiceApp = arrayApps.findIndex(a => a.app === sistema);
            if (indiceApp !== -1) {
                arrayApps[indiceApp].fecha = moment().toDate();
            } else {
                indiceApp = arrayApps.findIndex(a => a.app !== sistema);
                const sistema2 = arrayApps[indiceApp].app;
                const resultado = await consultarEstadoInsumo(receta, sistema2);

                if (resultado.success) {
                    const { recetaDisp, tipo, dispensada } = resultado;

                    if (dispensada) {
                        recetaDisp.dispensas.forEach(async d => {
                            const dispensaInsumo = {
                                ...d.dispensa,
                                insumos: d.dispensa.insumos || d.dispensa.medicamentos
                            };
                            receta = d.estado ? await dispensar(receta, d.estado, dispensaInsumo, sistema2) : receta;
                        });
                        incluirReceta = false;
                    } else {
                        if (tipo === 'sin-dispensa') {
                            receta.appNotificada = arrayApps.filter(a => a.app !== sistema2);
                            receta.appNotificada.push(appN);
                        } else {
                            receta.appNotificada[indiceApp].fecha = moment().toDate();
                            incluirReceta = false;
                        }
                    }
                } else {
                    incluirReceta = false;
                }
            }
        } else {
            receta.appNotificada.push(appN);
            incluirReceta = true;
        }
        Auth.audit(receta, req);
        await receta.save();
        return incluirReceta ? receta : null;
    });
    const recetasUpdated = await Promise.all(recetasPaciente);
    return recetasUpdated.filter(r => r !== null);
}

/**
 * Busca recetas de insumos filtrando por rango de fechas y estado.
 * Incluye estados de receta y de dispensa simultáneamente.
 */
export async function buscarRecetasInsumosConFiltros(req) {
    try {
        const { fechaInicio, fechaFin, estado, documento, sexo } = req.query;
        const filter: any = {};
        const statusVal = req.query.status;
        const estadoVal = estado;
        let estadoParam = null;

        if (estadoVal && statusVal) {
            estadoParam = `${estadoVal},${statusVal}`;
        } else {
            estadoParam = estadoVal ?? statusVal;
        }
        if (!estadoParam || String(estadoParam).trim() === '') {
            estadoParam = 'vigente';
        }

        // Validación mínima: al menos un filtro
        if (!documento && !sexo && !estadoParam) {
            throw new ParamsIncorrect();
        }

        // Filtro por rango de fechas sobre fechaRegistro
        if (fechaInicio || fechaFin) {
            filter['fechaRegistro'] = {};
            if (fechaInicio) {
                filter['fechaRegistro'].$gte = moment(fechaInicio, 'DD-MM-YYYY').startOf('day').toDate();
            }
            if (fechaFin) {
                filter['fechaRegistro'].$lte = moment(fechaFin, 'DD-MM-YYYY').endOf('day').toDate();
            }
        } else {
            // Default: último mes hasta hoy si no se especifican fechas
            filter['fechaRegistro'] = {
                $gte: moment().subtract(1, 'months').startOf('day').toDate(),
                $lte: moment().endOf('day').toDate()
            };
        }

        // Filtro por estado aplicado tanto a receta como a dispensa
        if (estadoParam) {
            const estadosRaw = String(estadoParam).replace(/ /g, '').split(',').filter(Boolean);
            const incluyeTodas = estadosRaw.some(e => e.toLowerCase() === 'todas');
            // Si llega "todas" (solo o incluido), no aplicar filtro de estado
            if (!incluyeTodas) {
                const estados = estadosRaw;
                if (estados.length) {
                    const or: any[] = [];
                    if (estados.length === 1) {
                        const val = estados[0];
                        or.push({ 'estadoActual.tipo': val });
                        or.push({ 'estadoDispensaActual.tipo': val });
                    } else {
                        estados.forEach(val => {
                            or.push({ 'estadoActual.tipo': val });
                            or.push({ 'estadoDispensaActual.tipo': val });
                        });
                    }
                    filter['$or'] = or;
                }
            } else {
                // Forzar que se tome cualquier estadoActual.tipo
                filter['estadoActual.tipo'] = { $exists: true };
            }
        }

        // Filtros por datos del paciente
        if (documento) {
            filter['paciente.documento'] = documento;
        }
        if (sexo) {
            filter['paciente.sexo'] = sexo;
        }

        let recetasInsumos: any = await RecetaInsumo.find(filter);

        if (!recetasInsumos.length) {
            return [];
        }

        // Generar idReceta para recetas que no lo tengan
        const recetasActualizadas = [];
        for (const receta of recetasInsumos) {
            if (!receta.idReceta) {
                receta.idReceta = await generarIdSecuencial(receta.createdAt || new Date(), 0);
                Auth.audit(receta, req);
                await receta.save();
            }
            recetasActualizadas.push(receta);
        }
        recetasInsumos = recetasActualizadas;

        const user = req.user;
        if (user?.type === 'app-token') {
            // si es un usuario de app y no tiene nombre de sistema asignado, no se envia recetas
            const sistema = user.app?.nombre ? user.app.nombre.toLowerCase() : '';
            recetasInsumos = sistema ? await registrarAppNotificadas(req, recetasInsumos, sistema) : [];
        }

        return recetasInsumos;
    } catch (err) {
        await informarLog.error('buscarRecetasInsumosConFiltros', { query: req.query }, err, req);
        return err;
    }
}

async function fetchRecetasInsumosExpandidas(recetasOriginales: any[]) {
    const recetasExpandidas: any[] = [];
    const procesados = new Set();

    for (const recetaOriginal of recetasOriginales) {
        const esProlongado = recetaOriginal.insumo?.tratamientoProlongado && recetaOriginal.idRegistro != null;
        if (esProlongado) {
            const insumoKey = recetaOriginal.insumo?.id || recetaOriginal.insumo?.nombre || '';
            const groupKey = `${recetaOriginal.idRegistro}-${insumoKey}`;
            if (!procesados.has(groupKey)) {
                procesados.add(groupKey);

                const filtroInsumo: any = { idRegistro: recetaOriginal.idRegistro };
                if (recetaOriginal.insumo?.id) {
                    filtroInsumo['insumo.id'] = recetaOriginal.insumo.id;
                } else if (recetaOriginal.insumo?.nombre) {
                    filtroInsumo['insumo.nombre'] = recetaOriginal.insumo.nombre;
                }

                const prolongadas = await RecetaInsumo.find(filtroInsumo).sort({ 'insumo.ordenTratamiento': 1 });

                for (const r of prolongadas) {
                    if (!recetasExpandidas.find(e => e._id.toString() === r._id.toString())) {
                        recetasExpandidas.push(r);
                    }
                }
            }
        } else {
            if (!recetasExpandidas.find(e => e._id.toString() === recetaOriginal._id.toString())) {
                recetasExpandidas.push(recetaOriginal);
            }
        }
    }
    return recetasExpandidas;
}

async function validarRenovacionInsumo(recetaOriginal: any) {
    const estadoActual = recetaOriginal.estadoActual?.tipo;

    if (!['finalizada', 'vencida'].includes(estadoActual)) {
        throw new RecetaNotEdit(
            `La receta de insumo ${recetaOriginal._id} está en estado "${estadoActual}" y no puede renovarse. Solo se permiten estados: finalizada, vencida`
        );
    }

    const estuveSuspendida = recetaOriginal.estados?.some((e: any) => e.tipo === 'suspendida');
    if (estuveSuspendida) {
        throw new RecetaNotEdit(`La receta de insumo ${recetaOriginal._id} fue suspendida y no puede renovarse`);
    }

    if (recetaOriginal.idRegistro) {
        const pendiente = await RecetaInsumo.findOne({
            idRegistro: recetaOriginal.idRegistro,
            'estadoActual.tipo': 'pendiente'
        });
        if (pendiente) {
            throw new RecetaNotEdit(
                `La receta de insumo ${recetaOriginal._id} tiene recetas pendientes del tratamiento prolongado y no puede renovarse`
            );
        }
    }

    const fechaLimiteRenovacion = moment().subtract(1, 'year').toDate();
    if (recetaOriginal.fechaRegistro < fechaLimiteRenovacion) {
        throw new RecetaNotEdit(
            `La receta de insumo ${recetaOriginal._id} tiene más de 1 año de antigüedad y no puede renovarse`
        );
    }
}

async function aplicarRenovacionInsumo(recetaOriginal: any, profesionalData: any, organizacion: any, ahora: Date, req: any, nuevoIdRegistro: string, tieneObraSocial: boolean, obraSocial: any) {
    const insumo = recetaOriginal.insumo;
    const esProlongado = insumo?.tratamientoProlongado && insumo?.tiempoTratamiento?.id != null;
    const ordenTratamiento = insumo?.ordenTratamiento || 0;

    const recetaObj = recetaOriginal.toObject();
    delete recetaObj._id;
    delete recetaObj.id;
    const recetaNueva: any = new RecetaInsumo(recetaObj);
    recetaNueva.idReceta = undefined;
    recetaNueva.idRegistro = nuevoIdRegistro;

    if (tieneObraSocial && recetaNueva.paciente) {
        recetaNueva.paciente.obraSocial = (obraSocial && obraSocial.nombre !== 'Sin obra social') ? obraSocial : null;
    }

    recetaNueva.profesional = profesionalData as any;
    recetaNueva.organizacion = {
        id: Types.ObjectId(organizacion.id),
        nombre: organizacion.nombre
    } as any;

    recetaNueva.fechaRegistro = moment(ahora).add(ordenTratamiento * 30, 'days').toDate();
    recetaNueva.origenExterno = undefined as any;

    const nuevoEstado = ordenTratamiento < 1 ? 'vigente' : 'pendiente';
    recetaNueva.estados = [{ tipo: nuevoEstado } as any];
    recetaNueva.estadosDispensa = [{ tipo: 'sin-dispensa', fecha: ahora } as any];

    recetaNueva.dispensa = [];
    recetaNueva.appNotificada = [];

    const MAX_RENOVACIONES = 12;
    let numRenovacion: number;

    if (recetaOriginal.numeroRenovacion != null) {
        if (esProlongado) {
            const cantMeses = parseInt(insumo.tiempoTratamiento.id, 10);
            numRenovacion = recetaOriginal.numeroRenovacion + cantMeses;
        } else {
            numRenovacion = recetaOriginal.numeroRenovacion + 1;
        }
    } else {
        if (esProlongado) {
            const cantMeses = parseInt(insumo.tiempoTratamiento.id, 10);
            numRenovacion = cantMeses + 1 + ordenTratamiento;
        } else {
            numRenovacion = 1;
        }
    }

    if (numRenovacion > MAX_RENOVACIONES) {
        throw new RecetaNotEdit(
            `La receta de insumo ${recetaOriginal._id} ya alcanzó el máximo de ${MAX_RENOVACIONES} renovaciones`
        );
    }

    recetaNueva.idRecetaOriginal = recetaOriginal.idRecetaOriginal || recetaOriginal._id.toString();
    recetaNueva.numeroRenovacion = numRenovacion;

    if (req.user) {
        Auth.audit(recetaNueva as any, req);
    } else {
        recetaNueva.audit(req);
    }
    await recetaNueva.save();

    return recetaNueva;
}

export async function renovarRecetasInsumos(req) {
    const { recetasIds, profesional: profBody, organizacion, obraSocial } = req.body;
    const tieneObraSocial = Object.prototype.hasOwnProperty.call(req.body, 'obraSocial');

    try {
        if (!recetasIds || !Array.isArray(recetasIds) || recetasIds.length === 0) {
            throw new ParamsIncorrect('Se requiere al menos un ID de receta en recetasIds');
        }
        if (!profBody || !profBody.id) {
            throw new ParamsIncorrect('Se requiere el objeto profesional con id');
        }
        if (!organizacion || !organizacion.id) {
            throw new ParamsIncorrect('Se requiere el objeto organizacion con id');
        }

        const idsInvalidos = recetasIds.filter(id => !Types.ObjectId.isValid(id));
        if (idsInvalidos.length > 0) {
            throw new ParamsIncorrect(`IDs de receta inválidos: ${idsInvalidos.join(', ')}`);
        }

        const recetasOriginales: any[] = await RecetaInsumo.find({
            _id: { $in: recetasIds.map(id => Types.ObjectId(id)) }
        });

        if (recetasOriginales.length !== recetasIds.length) {
            const encontrados = recetasOriginales.map(r => r._id.toString());
            const faltantes = recetasIds.filter(id => !encontrados.includes(id));
            throw new RecetaNotFound(`Recetas de insumos no encontradas: ${faltantes.join(', ')}`);
        }

        const recetasExpandidas: any[] = await fetchRecetasInsumosExpandidas(recetasOriginales);

        const profAndes: any = await Profesional.findById(profBody.id);
        if (!profAndes) {
            throw new ParamsIncorrect('Profesional no encontrado en la base de datos');
        }
        const { profesionGrado, matriculaGrado, especialidades } = await getProfesionActualizada(profAndes);
        const profesionalData = {
            _id: profAndes._id,
            id: profAndes._id,
            nombre: profAndes.nombre,
            apellido: profAndes.apellido,
            documento: profAndes.documento,
            profesion: profesionGrado,
            especialidad: especialidades,
            matricula: matriculaGrado
        };

        for (const recetaOriginal of recetasExpandidas) {
            await validarRenovacionInsumo(recetaOriginal);
        }

        const nuevasRecetas = [];
        const ahora = new Date();
        const nuevosIdRegistro = new Map<string, string>();
        for (const recetaOriginal of recetasExpandidas) {
            const keyRegistro = recetaOriginal.idRegistro || recetaOriginal._id.toString();
            if (!nuevosIdRegistro.has(keyRegistro)) {
                nuevosIdRegistro.set(keyRegistro, new Types.ObjectId().toString());
            }
            const nuevoIdRegistro = nuevosIdRegistro.get(keyRegistro);
            const recetaRenovada = await aplicarRenovacionInsumo(recetaOriginal, profesionalData, organizacion, ahora, req, nuevoIdRegistro, tieneObraSocial, obraSocial);
            nuevasRecetas.push(recetaRenovada);
        }

        return nuevasRecetas;

    } catch (err) {
        createLog.error('renovarRecetasInsumos', { recetasIds, profBody, organizacion }, err, req);
        return err;
    }
}
