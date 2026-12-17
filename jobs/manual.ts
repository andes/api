/**
 * Corre un Job de forma manual. Corre desde el root del proyecto.
 *
 * node jobs/manual.js [Js File to run]
*/


import { AndesDrive } from '@andes/drive/';
import { Drive } from '../config.private';
import { Connections } from './../connections';

const path = require('path');

export interface ManualActionOptions {
    exit?: (code: number) => void;
    logError?: (error: any) => void;
    loadAction?: (actionName: string) => any;
}

function errorMessage(error: any): string {
    if (!error) {
        return 'Error desconocido';
    }
    return error.stack || error.message || String(error);
}

export function resolveManualAction(actionName: string): any {
    return require(path.join('..', actionName));
}

export function runManualAction(actionName: string, options: ManualActionOptions = {}): void {
    const exit = options.exit || ((code: number) => process.exit(code));
    const logError = options.logError || ((error: any) => {
        process.stderr.write(`[jobs] Error ejecutando ${actionName}: ${errorMessage(error)}\n`);
    });
    const loadAction = options.loadAction || resolveManualAction;
    let finished = false;

    const done = (error?: any) => {
        if (finished) {
            return;
        }
        finished = true;
        if (error) {
            logError(error);
            exit(1);
            return;
        }
        exit(0);
    };

    let action: any;
    try {
        if (!actionName) {
            throw new Error('Debe indicar la acción del job a ejecutar');
        }
        action = loadAction(actionName);
        if (typeof action !== 'function') {
            throw new Error(`La acción ${actionName} no exporta una función ejecutable`);
        }
    } catch (error) {
        done(error);
        return;
    }

    try {
        const result = action(done);
        if (result && typeof result.then === 'function') {
            result.then(() => done(), (error: any) => done(error));
        }
    } catch (error) {
        done(error);
    }
}

function setupRuntime(): void {
    Connections.initialize();
    AndesDrive.setup(Drive);

    const { setupServices } = require('../services');
    setupServices();

    require('./../modules/webhook');
}

function main(): void {
    try {
        setupRuntime();
    } catch (error) {
        process.stderr.write(`[jobs] Error inicializando entorno de jobs: ${errorMessage(error)}\n`);
        process.exit(1);
        return;
    }
    runManualAction(process.argv[2]);
}

if (require.main === module) {
    main();
}
