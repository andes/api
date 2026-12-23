import * as debug from 'debug';
import * as moment from 'moment';
import * as mongoose from 'mongoose';
import { Profesional } from '../../../core/tm/schemas/profesional';
import { ISms, sendSms } from '../../../utils/roboSender';
import { toArray } from '../../../utils/utils';
import { Agenda } from '../../turnos/schemas/agenda';
import { PacienteApp } from '../schemas/pacienteApp';
import { recordatorio } from '../schemas/recordatorio';
import { NotificationService } from './NotificationService';


const log = debug('RecordatorioController');

const async = require('async');
const agendasRemainderDays = 1;

/**
 *
 * Recordatorios de turnos
 *
 */

export function buscarTurnosARecordar(dayOffset) {
    return new Promise(async (resolve, reject) => {

        const startDay = moment.utc().add(dayOffset, 'days').startOf('day').toDate();
        const endDay = moment.utc().add(dayOffset, 'days').endOf('day').toDate();

        const matchTurno = {};
        matchTurno['estado'] = { $in: ['disponible', 'publicada'] };
        matchTurno['bloques.turnos.horaInicio'] = { $gte: startDay, $lte: endDay };
        matchTurno['bloques.turnos.estado'] = 'asignado';

        let pipeline = [];

        pipeline = [
            { $match: matchTurno },
            { $unwind: '$bloques' },
            { $unwind: '$bloques.turnos' },
            { $match: matchTurno }
        ];
        const data = await toArray(Agenda.aggregate(pipeline).cursor({}).exec());

        const turnos = [];
        data.forEach((elem: any) => {
            const turno = elem.bloques.turnos;
            turno.id = elem.bloques.turnos._id;
            turno.paciente = elem.bloques.turnos.paciente;
            turno.tipoRecordatorio = 'turno';
            turnos.push(turno);
        });

        guardarRecordatorioTurno(turnos, (ret) => {
            resolve(null);
        });

    });
}


export function guardarRecordatorioTurno(turnos: any[], callback) {

    async.forEach(turnos, (turno, done) => {
        recordatorio.findOne({ idTurno: turno._id }, (err, objFound) => {

            if (objFound) {
                log('__ El recordatorio existe __');
                return done();
            }

            const recordatorioTurno = new recordatorio({
                idTurno: turno._id,
                fechaTurno: turno.horaInicio,
                paciente: turno.paciente,
                tipoRecordatorio: turno.tipoRecordatorio,
                estadoEnvio: false,
            });

            recordatorioTurno.save((_err, user: any) => {

                if (_err) {
                    return done(_err);
                }

                return done(turno);
            });

        });

    }, callback);
}


export function enviarTurnoRecordatorio(): Promise<void> {
    return new Promise((resolve, reject) => {
        recordatorio.find({ estadoEnvio: false }, (err, elems) => {
            if (err) {
                reject(err);
                return;
            }

            const envios = (elems || []).map((turno: any) => {
                const smsOptions: ISms = {
                    phone: turno.paciente.telefono,
                    message: 'Sr ' + turno.paciente.apellido + ' le recordamos que tiene un turno para el día: ' + moment(turno.fechaTurno).format('DD/MM/YYYY')
                };

                return sendSms(smsOptions).then(() => {
                    turno.estadoEnvio = true;
                    return turno.save();
                }).then(() => {
                    log('El SMS se envío correctamente');
                });
            });

            Promise.all(envios).then(() => resolve()).catch(reject);
        });
    });
}


/**
 *
 * Recordatorios de agendas
 *
 */

export function agendaRecordatorioQuery(dayOffset) {
    return new Promise(async (resolve, reject) => {
        const startDay = moment(new Date()).add(dayOffset, 'days').startOf('day').toDate() as any;
        const endDay = moment(new Date()).add(dayOffset, 'days').endOf('day').toDate() as any;
        const match = {
            estado: { $in: ['disponible', 'publicada'] },
            horaInicio: {
                $gte: startDay,
                $lte: endDay
            }
        };

        const pipeline = [
            { $match: match },
            { $unwind: { path: '$profesionales', preserveNullAndEmptyArrays: true } },
            { $unwind: { path: '$avisos', preserveNullAndEmptyArrays: true } },
            {
                $match: {
                    avisos: { $exists: false }
                }
            },
            {
                $group: {
                    _id: { profesional: '$profesionales._id' },
                    agenda: { $push: '$$ROOT' }
                }
            }
        ];

        const query = Agenda.aggregate(pipeline).cursor({}).exec();
        const data = await toArray(query);
        return resolve(data);
    });
}

export function recordarAgenda() {
    return agendaRecordatorioQuery(agendasRemainderDays).then((data: any[]) => {
        const stack = [];
        data.forEach(item => {
            const profId = item._id.profesional;
            const date = moment(new Date()).add(agendasRemainderDays, 'days').startOf('day').toDate() as any;

            const recordatorioAgenda = new recordatorio({
                tipoRecordatorio: 'agenda',
                estadoEnvio: false,
                dataAgenda: {
                    profesionalId: profId,
                    fecha: date
                }
            });

            stack.push(recordatorioAgenda.save());

        });

        return Promise.all(stack);

    });
}

export function enviarAgendaNotificacion() {
    recordatorio.find({ tipoRecordatorio: 'agenda', estadoEnvio: false }, (err, recordatiorios: any) => {
        recordatiorios.forEach((item) => {
            Promise.all([
                Profesional.findById(item.dataAgenda.profesionalId),
                PacienteApp.findOne({ profesionalId: mongoose.Types.ObjectId(item.dataAgenda.profesionalId) })
            ]).then(datos => {
                if (datos[0] && datos[1]) {
                    const notificacion = {
                        body: 'Te recordamos que tienes agendas sin confirmar.'
                    };
                    NotificationService.sendNotification(datos[1], notificacion);
                } else {
                    log('No tiene app');
                }
            }).catch(() => {
                log('Error en la cuenta');
            });
            item.estadoEnvio = true;
            item.save();
        });
    });
}

