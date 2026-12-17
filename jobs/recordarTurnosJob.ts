import * as recordatorioCtrl from './../modules/mobileApp/controller/RecordatorioController';

async function run(done) {
    try {
        await recordatorioCtrl.buscarTurnosARecordar(1);
        await recordatorioCtrl.enviarTurnoRecordatorio();
        done();
    } catch (error) {
        done(error);
    }
}

export = run;
