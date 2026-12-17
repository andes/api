import { importLAMPResults } from './../modules/forms/forms-epidemiologia/controller/forms-epidemiologia.controller';


async function run(done) {
    try {
        await importLAMPResults();
        done();
    } catch (error) {
        done(error);
    }
}
export = run;
