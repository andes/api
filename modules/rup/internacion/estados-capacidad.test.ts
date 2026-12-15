jest.mock('../../../auth/auth.class', () => ({
    Auth: {
        authenticate: () => (req, res, next) => next(),
        check: jest.fn(),
        getOrganization: jest.fn()
    }
}));
jest.mock('../../../core/tm/schemas/organizacion', () => ({
    Organizacion: { findOne: jest.fn() }
}));

import { Auth } from '../../../auth/auth.class';
import { Organizacion } from '../../../core/tm/schemas/organizacion';
import { Estados } from './estados.schema';
import { EstadosCtr } from './estados.routes';

// Todos los accesos a persistencia están simulados; estas pruebas no abren conexiones.
describe('Capacidad de ocupación de internación', () => {
    let req;
    let res;
    let estado;

    beforeEach(() => {
        jest.restoreAllMocks();
        jest.clearAllMocks();
        (Auth.check as jest.Mock).mockReturnValue(true);
        (Auth.getOrganization as jest.Mock).mockReturnValue('000000000000000000000001');
        (Organizacion.findOne as jest.Mock).mockResolvedValue({
            unidadesOrganizativas: [{ conceptId: '123', term: 'Clínica médica' }]
        });
        req = {
            params: { id: '000000000000000000000002', conceptId: '123' },
            body: { capacidad: 10 },
            user: { usuario: { id: 'usuario-1', username: 'medico', nombreCompleto: 'Ana Pérez' } }
        };
        res = { status: jest.fn(), sendStatus: jest.fn(), json: jest.fn() };
        Object.values(res).forEach((fn: any) => fn.mockReturnValue(res));
        estado = {
            capacidadOcupacion: [{ conceptId: '456', capacidad: 5 }],
            columns: { documento: true },
            increment: jest.fn(),
            audit: jest.fn(),
            save: jest.fn().mockResolvedValue(undefined)
        };
        jest.spyOn(Estados, 'findOne').mockResolvedValue(estado);
    });

    afterEach(() => jest.restoreAllMocks());

    it('rechaza escrituras sin el permiso del panel', async () => {
        (Auth.check as jest.Mock).mockReturnValue(false);
        await EstadosCtr.guardarCapacidad(req, res);
        expect(res.sendStatus).toHaveBeenCalledWith(403);
        expect(Estados.findOne).not.toHaveBeenCalled();
    });

    it('rechaza eliminaciones sin permiso', async () => {
        (Auth.check as jest.Mock).mockReturnValue(false);
        await EstadosCtr.eliminarCapacidad(req, res);
        expect(res.sendStatus).toHaveBeenCalledWith(403);
        expect(estado.save).not.toHaveBeenCalled();
    });

    it('requiere un efector autenticado', async () => {
        (Auth.getOrganization as jest.Mock).mockReturnValue(null);
        await EstadosCtr.guardarCapacidad(req, res);
        expect(res.sendStatus).toHaveBeenCalledWith(403);
    });

    it.each([0, -1, 1.5, NaN, Infinity, '10', null, undefined, Number.MAX_SAFE_INTEGER + 1])(
        'rechaza capacidades inválidas: %s', async capacidad => {
            req.body.capacidad = capacidad;
            await EstadosCtr.guardarCapacidad(req, res);
            expect(res.status).toHaveBeenCalledWith(400);
            expect(estado.save).not.toHaveBeenCalled();
        }
    );

    it('limita la escritura al documento de internación médica del efector', async () => {
        (Estados.findOne as jest.Mock).mockResolvedValue(null);
        await EstadosCtr.guardarCapacidad(req, res);
        expect(Estados.findOne).toHaveBeenCalledWith({
            _id: req.params.id, organizacion: '000000000000000000000001', ambito: 'internacion', capa: 'medica'
        });
        expect(res.sendStatus).toHaveBeenCalledWith(404);
    });

    it('rechaza unidades que no pertenecen al efector', async () => {
        (Organizacion.findOne as jest.Mock).mockResolvedValue(null);
        await EstadosCtr.guardarCapacidad(req, res);
        expect(res.status).toHaveBeenCalledWith(400);
        expect(estado.save).not.toHaveBeenCalled();
    });

    it('acepta el identificador de una unidad registrada aunque no sea numérico', async () => {
        req.params.conceptId = 'unidad-123';
        (Organizacion.findOne as jest.Mock).mockResolvedValue({
            unidadesOrganizativas: [{ conceptId: 'unidad-123', term: 'Clínica médica' }]
        });
        await EstadosCtr.guardarCapacidad(req, res);
        expect(Organizacion.findOne).toHaveBeenCalledWith({
            _id: '000000000000000000000001',
            'unidadesOrganizativas.conceptId': 'unidad-123'
        }, { unidadesOrganizativas: 1 });
        expect(estado.save).toHaveBeenCalledTimes(1);
    });

    it('agrega una unidad conservando las otras y la configuración existente', async () => {
        await EstadosCtr.guardarCapacidad(req, res);
        expect(estado.capacidadOcupacion[0]).toEqual({ conceptId: '456', capacidad: 5 });
        expect(estado.capacidadOcupacion[1]).toEqual({
            conceptId: '123', term: 'Clínica médica', capacidad: 10,
            historial: [{
                fecha: expect.any(Date), capacidad: 10,
                usuario: { id: 'usuario-1', usuario: 'medico', nombreCompleto: 'Ana Pérez' }
            }]
        });
        expect(estado.columns).toEqual({ documento: true });
        expect(estado.increment).toHaveBeenCalled();
        expect(estado.audit).toHaveBeenCalledWith(req);
        expect(estado.save).toHaveBeenCalledTimes(1);
    });

    it('actualiza una unidad existente sin duplicarla', async () => {
        const cambioAnterior = { fecha: new Date('2026-01-01'), capacidad: 2, usuario: { id: 'otro', usuario: 'otro', nombreCompleto: 'Otro Usuario' } };
        estado.capacidadOcupacion.push({ conceptId: '123', capacidad: 2, historial: [cambioAnterior] });
        await EstadosCtr.guardarCapacidad(req, res);
        const actualizadas = estado.capacidadOcupacion.filter(item => item.conceptId === '123');
        expect(actualizadas).toHaveLength(1);
        expect(actualizadas[0].term).toBe('Clínica médica');
        expect(actualizadas[0].capacidad).toBe(10);
        expect(actualizadas[0].historial).toEqual([expect.objectContaining({ capacidad: 10 }), cambioAnterior]);
    });

    it('admite documentos anteriores que no tienen capacidadOcupacion', async () => {
        delete estado.capacidadOcupacion;
        await EstadosCtr.guardarCapacidad(req, res);
        expect(estado.capacidadOcupacion).toEqual([expect.objectContaining({ conceptId: '123', term: 'Clínica médica', capacidad: 10 })]);
    });

    it('desactiva únicamente la capacidad seleccionada y conserva su historial', async () => {
        const cambioAnterior = { fecha: new Date('2026-01-01'), capacidad: 10, usuario: { id: 'otro', usuario: 'otro', nombreCompleto: 'Otro Usuario' } };
        estado.capacidadOcupacion.push({ conceptId: '123', capacidad: 10, historial: [cambioAnterior] });
        await EstadosCtr.eliminarCapacidad(req, res);
        expect(estado.capacidadOcupacion[0]).toEqual({ conceptId: '456', capacidad: 5 });
        expect(estado.capacidadOcupacion[1]).toEqual(expect.objectContaining({ conceptId: '123', term: 'Clínica médica', capacidad: null }));
        expect(estado.capacidadOcupacion[1].historial).toEqual([expect.objectContaining({ capacidad: null }), cambioAnterior]);
    });

    it('reactiva una capacidad sin perder los cambios anteriores', async () => {
        const eliminacion = { fecha: new Date('2026-01-01'), capacidad: null, usuario: { id: 'otro', usuario: 'otro', nombreCompleto: 'Otro Usuario' } };
        estado.capacidadOcupacion.push({ conceptId: '123', capacidad: null, historial: [eliminacion] });
        await EstadosCtr.guardarCapacidad(req, res);
        const actual = estado.capacidadOcupacion.find(item => item.conceptId === '123');
        expect(actual.term).toBe('Clínica médica');
        expect(actual.capacidad).toBe(10);
        expect(actual.historial).toEqual([expect.objectContaining({ capacidad: 10 }), eliminacion]);
    });

    it('informa conflictos de edición sin sobrescribir silenciosamente', async () => {
        estado.save.mockRejectedValue(Object.assign(new Error(), { name: 'VersionError' }));
        await EstadosCtr.guardarCapacidad(req, res);
        expect(res.status).toHaveBeenCalledWith(409);
        expect(res.json).not.toHaveBeenCalledWith(estado);
    });

    it('impide editar capacidad mediante las rutas genéricas', async () => {
        expect(await EstadosCtr.populate({
            capacidadOcupacion: [], 'capacidadOcupacion.0.capacidad': 2, columns: { documento: true }
        })).toEqual({ columns: { documento: true } });
    });

    it('el esquema conserva la capacidad como atributo opcional', () => {
        const documento = new Estados({});
        expect(documento.capacidadOcupacion).toBeUndefined();
        expect(documento.validateSync()).toBeUndefined();
    });

    it('el esquema permite conservar una capacidad eliminada', () => {
        const documento = new Estados({ capacidadOcupacion: [{
            conceptId: '123', term: 'Clínica médica', capacidad: null,
            historial: [{ fecha: new Date(), capacidad: null, usuario: { id: 'usuario-1', usuario: 'medico', nombreCompleto: 'Ana Pérez' } }]
        }] });
        expect(documento.validateSync()).toBeUndefined();
        expect(documento.toObject().capacidadOcupacion[0].term).toBe('Clínica médica');
    });

    it.each([0, -1, 1.5, Infinity])('el esquema rechaza la capacidad %s', capacidad => {
        const documento = new Estados({ capacidadOcupacion: [{ conceptId: '123', capacidad }] });
        expect(documento.validateSync()).toBeDefined();
    });

    it('el esquema rechaza unidades duplicadas', () => {
        const documento = new Estados({ capacidadOcupacion: [
            { conceptId: '123', capacidad: 1 }, { conceptId: '123', capacidad: 2 }
        ] });
        expect(documento.validateSync()).toBeDefined();
    });

});
