jest.mock('../../../auth/auth.class', () => ({ Auth: {} }));
jest.mock('../../../connections', () => ({ AppCache: {} }));
jest.mock('../../../config.private', () => ({ userScheduler: {} }));
jest.mock('../../../core-v2/mpi/paciente/paciente.routes', () => ({ PacienteCtr: {} }));
jest.mock('../../../core/term/controller/snomed.controller', () => ({ SnomedCtr: {} }));
jest.mock('../../rup/schemas/prestacion', () => ({ Prestacion: {}, PrestacionHistorial: {} }));
jest.mock('../controllers/rup', () => ({ buscarEnHuds: jest.fn() }));
jest.mock('../../../core/tm/schemas/tipoPrestacion', () => ({
    tipoPrestacion: { findOne: jest.fn() }
}));
jest.mock('../../constantes/constantes.schema', () => ({
    Constantes: { findOne: jest.fn() }
}));

import moment = require('moment');
import { tipoPrestacion } from '../../../core/tm/schemas/tipoPrestacion';
import { Constantes } from '../../constantes/constantes.schema';
import { estaFueraDePlazoRomperValidacion } from './prestacion';

const tipoPrestacionMock = tipoPrestacion as any;
const constantesMock = Constantes as any;

function estado(tipo: string, dias: number) {
    return {
        tipo,
        createdAt: moment().subtract(dias, 'days').toDate()
    };
}

function prestacionConEstados(estados: any[], conceptId = '123') {
    return {
        estados,
        solicitud: { tipoPrestacion: { conceptId } }
    };
}

function prestacionValidadaHace(dias: number, conceptId = '123') {
    return prestacionConEstados([estado('validada', dias)], conceptId);
}

describe('RUP-557 - estaFueraDePlazoRomperValidacion', () => {
    beforeEach(() => {
        jest.resetAllMocks();
        constantesMock.findOne.mockResolvedValue(null);
    });

    it('no marca fuera de plazo si no hay estado validada', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({ tiempoLimiteRomperValidacion: 10 });
        const resultado = await estaFueraDePlazoRomperValidacion(prestacionConEstados([]));
        expect(resultado).toBe(false);
    });

    it('respeta el limite configurado en el concepto (dentro del plazo)', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({ tiempoLimiteRomperValidacion: 10 });
        const resultado = await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(5));
        expect(resultado).toBe(false);
    });

    it('respeta el limite configurado en el concepto (fuera del plazo)', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({ tiempoLimiteRomperValidacion: 10 });
        const resultado = await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(11));
        expect(resultado).toBe(true);
    });

    it('no marca vencida en el dia limite exacto', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({ tiempoLimiteRomperValidacion: 30 });
        const resultado = await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(30));
        expect(resultado).toBe(false);
    });

    it('usa la constante como fallback cuando el concepto no tiene configuracion', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({});
        constantesMock.findOne.mockResolvedValue({ key: '60', nombre: 'tiempo limite (dias) para romper validacion' });
        expect(await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(45))).toBe(false);
        expect(await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(61))).toBe(true);
    });

    it('usa 30 dias por defecto cuando no hay concepto ni constante', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue(null);
        constantesMock.findOne.mockResolvedValue(null);
        expect(await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(29))).toBe(false);
        expect(await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(31))).toBe(true);
    });

    it('interpreta limites numericos enviados como string', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({ tiempoLimiteRomperValidacion: '15' });
        expect(await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(10))).toBe(false);
        expect(await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(16))).toBe(true);
    });

    it('un limite 0 se considera vencido', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({ tiempoLimiteRomperValidacion: 0 });
        expect(await estaFueraDePlazoRomperValidacion(prestacionValidadaHace(0))).toBe(true);
    });

    it('usa la primera validacion aunque exista una revalidacion reciente', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({ tiempoLimiteRomperValidacion: 30 });
        const prestacion = prestacionConEstados([
            estado('validada', 60),
            estado('ejecucion', 50),
            estado('validada', 5)
        ]);
        expect(await estaFueraDePlazoRomperValidacion(prestacion)).toBe(true);
    });

    it('no marca vencida si la primera validacion esta dentro del plazo', async () => {
        tipoPrestacionMock.findOne.mockResolvedValue({ tiempoLimiteRomperValidacion: 30 });
        const prestacion = prestacionConEstados([
            estado('validada', 5),
            estado('ejecucion', 3),
            estado('validada', 1)
        ]);
        expect(await estaFueraDePlazoRomperValidacion(prestacion)).toBe(false);
    });
});
