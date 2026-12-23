import * as agendaCtrl from '../modules/turnos/controller/agenda';
import moment = require('moment');

async function run(done) {
    try {
        const fechaDesde = moment(new Date(2018, 11, 1)); // mes - 1
        const fechaHAsta = moment(new Date(2018, 11, 31)); // mes - 1

        const start = (moment(fechaDesde).startOf('day')).format('YYYY-MM-DD HH:mm:ss');
        const end = (moment(fechaHAsta).endOf('day')).format('YYYY-MM-DD HH:mm:ss');
        await agendaCtrl.actualizarEstadoAgendas(start, end);
        done();
    } catch (error) {
        done(error);
    }
}

export = run;
