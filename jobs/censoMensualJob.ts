import { censoMensualJob } from '../modules/rup/internacion/censo.controller';

async function run(done) {
    try {
        await censoMensualJob(done);
    } catch (error) {
        done(error);
    }
}

export = run;
