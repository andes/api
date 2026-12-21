/* eslint-disable no-console */
import { CamaEstados } from '../modules/rup/internacion/cama-estados.schema';
import { InternacionResumen } from '../modules/rup/internacion/resumen/internacion-resumen.schema';
import { SalaComunSnapshot } from '../modules/rup/internacion/sala-comun/sala-comun.schema';
import { SalaComunMovimientos } from '../modules/rup/internacion/sala-comun/sala-comun-movimientos.schema';
import {
    PlanIndicaciones,
    PlanIndicacionesEventos
} from '../modules/rup/internacion/plan-indicaciones/plan-indicaciones.schema';

function modifiedCount(result: any): number {
    return result?.modifiedCount ?? result?.nModified ?? 0;
}

/**
 * Script: CorregirIdsResumenEstadistica
 *
 * Repara internaciones creadas con el flujo anterior donde el
 * `InternacionResumen._id` no coincidia con `idInformeEstadistica`.
 *
 * Por cada resumen:
 *  - Crea/copia el resumen con `_id = idInformeEstadistica`.
 *  - Actualiza las referencias al id anterior en CamaEstados, SalaComun,
 *    PlanIndicaciones y PlanIndicacionesEventos.
 *  - Elimina el resumen anterior.
 *
 * Uso:
 *   node jobs/manual.js scripts/CorregirIdsResumenEstadistica
 *   node jobs/manual.js scripts/CorregirIdsResumenEstadistica --dry-run
 */
async function run(done) {
    const dryRun = process.argv.includes('--dry-run');

    let resumenesProcesados = 0;
    let resumenesConConflicto = 0;
    let camasActualizadas = 0;

    try {
        const cursor = InternacionResumen.find({
            idInformeEstadistica: { $exists: true, $ne: null }
        }).cursor({ batchSize: 100 });

        for await (const resumen of cursor) {
            const idViejo = resumen._id;
            const idNuevo = (resumen as any).idInformeEstadistica;

            if (!idNuevo || String(idViejo) === String(idNuevo)) {
                continue;
            }

            const existente = await InternacionResumen.findById(idNuevo, { _id: 1 }).lean();
            if (existente) {
                console.warn(`[WARN] Ya existe un resumen con _id ${idNuevo}. Se omite el resumen ${idViejo}.`);
                resumenesConConflicto++;
                continue;
            }

            if (dryRun) {
                console.log(`[DRY-RUN] resumen ${idViejo} -> ${idNuevo}`);
                resumenesProcesados++;
                continue;
            }

            const datos = resumen.toObject();
            delete datos._id;
            delete datos.__v;
            datos.idInformeEstadistica = idNuevo;

            await InternacionResumen.updateOne(
                { _id: idNuevo },
                { $set: datos },
                { upsert: true, runValidators: true }
            );

            const camasId = await CamaEstados.updateMany(
                { 'estados.idInternacion': idViejo },
                { $set: { 'estados.$[estado].idInternacion': idNuevo } },
                { arrayFilters: [{ 'estado.idInternacion': idViejo }] }
            );

            const camasExtrasId = await CamaEstados.updateMany(
                { 'estados.extras.idInternacion': idViejo },
                { $set: { 'estados.$[estado].extras.idInternacion': idNuevo } },
                { arrayFilters: [{ 'estado.extras.idInternacion': idViejo }] }
            );

            const salaSnapshots = await SalaComunSnapshot.updateMany(
                { 'ocupacion.idInternacion': idViejo },
                { $set: { 'ocupacion.$[ocupacion].idInternacion': idNuevo } },
                { arrayFilters: [{ 'ocupacion.idInternacion': idViejo }] }
            );

            const salaMovimientos = await SalaComunMovimientos.updateMany(
                { idInternacion: idViejo },
                { $set: { idInternacion: idNuevo } }
            );

            const indicaciones = await PlanIndicaciones.updateMany(
                { idInternacion: idViejo },
                { $set: { idInternacion: idNuevo } }
            );

            const indicacionesEventos = await PlanIndicacionesEventos.updateMany(
                { idInternacion: idViejo },
                { $set: { idInternacion: idNuevo } }
            );

            await InternacionResumen.deleteOne({ _id: idViejo });

            const referenciasActualizadas =
                modifiedCount(camasId) +
                modifiedCount(camasExtrasId) +
                modifiedCount(salaSnapshots) +
                modifiedCount(salaMovimientos) +
                modifiedCount(indicaciones) +
                modifiedCount(indicacionesEventos);

            camasActualizadas += referenciasActualizadas;
            resumenesProcesados++;

            console.log(
                `[OK] resumen ${idViejo} -> ${idNuevo} | referencias actualizadas: ${referenciasActualizadas}`
            );
        }
    } catch (error) {
        console.error('[ERROR] Corrigiendo IDs de resumen estadistico:', error);
    }

    console.log('\n========================================');
    console.log('  Reparacion IDs Resumen Estadistica');
    console.log('========================================');
    console.log(`${dryRun ? '[DRY-RUN] ' : ''}Resumenes procesados     : ${resumenesProcesados}`);
    console.log(`Resumenes con conflicto  : ${resumenesConConflicto}`);
    console.log(`Referencias actualizadas : ${camasActualizadas}`);

    done();
}

export = run;
