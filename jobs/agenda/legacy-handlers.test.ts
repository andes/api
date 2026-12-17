jest.mock('../../modules/turnos/controller/carpetasController/carpetasController', () => ({
    migrar: jest.fn(),
}));
jest.mock('../../core/tm/controller/campaniasSalud', () => ({
    campaniasVigentes: jest.fn(),
}));
jest.mock('../../modules/mobileApp/controller/AuthController', () => ({
    getPatientIdEnabledAccounts: jest.fn(),
}));
jest.mock('../../modules/mobileApp/controller/NotificationService', () => ({
    NotificationService: {
        notificarCampaniaSalud: jest.fn(),
    },
}));
jest.mock('../../modules/forms/forms-epidemiologia/controller/forms-epidemiologia.controller', () => ({
    importLAMPResults: jest.fn(),
}));
jest.mock('../../modules/mobileApp/controller/RecordatorioController', () => ({
    buscarTurnosARecordar: jest.fn(),
    enviarTurnoRecordatorio: jest.fn(),
}));

const carpetasCtrl = require('../../modules/turnos/controller/carpetasController/carpetasController');
const campaniasCtrl = require('../../core/tm/controller/campaniasSalud');
const authController = require('../../modules/mobileApp/controller/AuthController');
const { NotificationService } = require('../../modules/mobileApp/controller/NotificationService');
const formsEpidemiologia = require('../../modules/forms/forms-epidemiologia/controller/forms-epidemiologia.controller');
const recordatorioCtrl = require('../../modules/mobileApp/controller/RecordatorioController');

const actualizarCarpetasJob = require('../actualizarCarpetasJob');
const campaniasSaludJob = require('../campaniasSaludJob');
const jobLAMP = require('../jobLAMP');
const recordarTurnosJob = require('../recordarTurnosJob');
const recordatorioAgendaJob = require('../recordatorioAgendaJob');

function flushPromises(): Promise<void> {
    return new Promise(resolve => setImmediate(resolve));
}

async function runJob(job: any): Promise<any> {
    const done = jest.fn();
    job(done);
    await flushPromises();
    await flushPromises();
    expect(done).toHaveBeenCalledTimes(1);
    return done.mock.calls[0][0];
}

describe('Handlers legacy normalizados para Agenda', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        carpetasCtrl.migrar.mockResolvedValue(undefined);
        campaniasCtrl.campaniasVigentes.mockResolvedValue([]);
        authController.getPatientIdEnabledAccounts.mockResolvedValue([]);
        formsEpidemiologia.importLAMPResults.mockResolvedValue(undefined);
        recordatorioCtrl.buscarTurnosARecordar.mockResolvedValue(null);
        recordatorioCtrl.enviarTurnoRecordatorio.mockResolvedValue(undefined);
    });

    it('exportan una función ejecutable', () => {
        expect(typeof actualizarCarpetasJob).toBe('function');
        expect(typeof campaniasSaludJob).toBe('function');
        expect(typeof jobLAMP).toBe('function');
        expect(typeof recordarTurnosJob).toBe('function');
        expect(typeof recordatorioAgendaJob).toBe('function');
    });

    it('actualizarCarpetasJob espera migrar() y finaliza una vez', async () => {
        let resolveMigrar: any;
        carpetasCtrl.migrar.mockImplementation(() => new Promise(resolve => {
            resolveMigrar = resolve;
        }));
        const done = jest.fn();
        actualizarCarpetasJob(done);
        expect(done).not.toHaveBeenCalled();
        resolveMigrar();
        await flushPromises();
        await flushPromises();
        expect(done).toHaveBeenCalledTimes(1);
        expect(done.mock.calls[0][0]).toBeUndefined();
    });

    it('actualizarCarpetasJob propaga el error de migrar()', async () => {
        const error = new Error('error migrar');
        carpetasCtrl.migrar.mockRejectedValue(error);
        const result = await runJob(actualizarCarpetasJob);
        expect(result).toBe(error);
    });

    it('campaniasSaludJob espera cuentas y notifica antes de finalizar', async () => {
        campaniasCtrl.campaniasVigentes.mockResolvedValue([{ asunto: 'Campaña' }]);
        authController.getPatientIdEnabledAccounts.mockResolvedValue([{ id: 'cuenta-1' }, { id: 'cuenta-2' }]);
        const result = await runJob(campaniasSaludJob);
        expect(result).toBeUndefined();
        expect(NotificationService.notificarCampaniaSalud).toHaveBeenCalledTimes(2);
    });

    it('campaniasSaludJob propaga errores', async () => {
        const error = new Error('error campaña');
        campaniasCtrl.campaniasVigentes.mockRejectedValue(error);
        const result = await runJob(campaniasSaludJob);
        expect(result).toBe(error);
    });

    it('jobLAMP espera importLAMPResults y propaga errores', async () => {
        expect(await runJob(jobLAMP)).toBeUndefined();
        const error = new Error('error lamp');
        formsEpidemiologia.importLAMPResults.mockRejectedValue(error);
        expect(await runJob(jobLAMP)).toBe(error);
    });

    it('recordarTurnosJob y recordatorioAgendaJob esperan la búsqueda y el envío', async () => {
        expect(await runJob(recordarTurnosJob)).toBeUndefined();
        expect(await runJob(recordatorioAgendaJob)).toBeUndefined();
        expect(recordatorioCtrl.buscarTurnosARecordar).toHaveBeenCalledTimes(2);
        expect(recordatorioCtrl.enviarTurnoRecordatorio).toHaveBeenCalledTimes(2);
    });

    it('recordarTurnosJob y recordatorioAgendaJob propagan errores', async () => {
        const error = new Error('error recordatorio');
        recordatorioCtrl.buscarTurnosARecordar.mockRejectedValue(error);
        expect(await runJob(recordarTurnosJob)).toBe(error);
        expect(await runJob(recordatorioAgendaJob)).toBe(error);
    });
});
