import { actualizarPerfiles } from '../utils/scriptsMongo/actualizarPerfiles';

function run(done) {
    return actualizarPerfiles(done);
}

export = run;
