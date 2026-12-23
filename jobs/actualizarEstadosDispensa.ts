import { actualizarEstadosDispensa } from '../modules/recetas/recetasController';

function run(done) {
    actualizarEstadosDispensa()
        .then(() => done())
        .catch(error => done(error));
}

export = run;
