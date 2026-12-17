import { NotificationService } from '../modules/mobileApp/controller/NotificationService';
import * as campaniasCtrl from '../core/tm/controller/campaniasSalud';
import * as authController from '../modules/mobileApp/controller/AuthController';
import * as moment from 'moment';

/**
 * Job que envía notificaciones push en forma masiva a todos los pacientes que tienen la app mobile activa y con un paciente asociado.
 * @param done
 */
async function run(done) {
    try {
        const today = new Date(moment().format('YYYY-MM-DD'));
        const campanias: any = await campaniasCtrl.campaniasVigentes(today);
        if (campanias.length > 0) {
            for (const c of campanias) {
                const ids: any = await authController.getPatientIdEnabledAccounts();
                for (const i of (ids || [])) {
                    const datos = {
                        account: i,
                        campania: c
                    };
                    NotificationService.notificarCampaniaSalud(datos);
                }
            }
        }
        done();
    } catch (e) {
        done(e);
    }
}

export = run;
