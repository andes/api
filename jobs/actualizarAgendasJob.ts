import * as agendaCtrl from './../modules/turnos/controller/agenda';
import moment = require('moment');

async function run(done) {
    try {
        const fechaActualizar = moment(new Date());
        const start = (moment(fechaActualizar).startOf('day').subtract(1, 'days').toDate() as any);
        const end = (moment(start).endOf('day').toDate() as any);
        await Promise.all([
            agendaCtrl.actualizarTiposDeTurno(),
            agendaCtrl.actualizarEstadoAgendas(start, end)
        ]);
        done();
    } catch (error) {
        done(error);
    }
}

export = run;
