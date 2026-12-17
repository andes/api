import { vencimientoPrestacion } from './../modules/rup/controllers/prestacion';
async function run(done) {
    try {
        const result = await vencimientoPrestacion(done);
        if (result instanceof Error) {
            done(result);
            return;
        }
        done();
    } catch (error) {
        done(error);
    }
}
export = run;
