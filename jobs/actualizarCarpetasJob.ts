
import * as carpetasCtrl from './../modules/turnos/controller/carpetasController/carpetasController';

async function run(done) {
    try {
        await carpetasCtrl.migrar();
        done();
    } catch (error) {
        done(error);
    }
}

export = run;
