import * as fs from 'fs';
import * as path from 'path';
import { Fixtures } from './tipos';

/** Junta los FIXTURES de todos los archivos del directorio: para sumar un informe alcanza con agregar un archivo. */
export function cargarFixtures(): Fixtures {
    const todos: Fixtures = {};
    const archivos = fs.readdirSync(__dirname).filter(f => /\.ts$/.test(f) && !['index.ts', 'tipos.ts'].includes(f));
    for (const archivo of archivos.sort()) {
        const { FIXTURES } = require(path.join(__dirname, archivo));
        for (const nombre of Object.keys(FIXTURES || {})) {
            if (todos[nombre]) {
                throw new Error(`fixture duplicado: ${nombre} (${archivo})`);
            }
            todos[nombre] = FIXTURES[nombre];
        }
    }
    return todos;
}
