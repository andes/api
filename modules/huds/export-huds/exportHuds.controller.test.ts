import { execFileSync } from 'child_process';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Writable } from 'stream';
import { Types } from 'mongoose';

const mockPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
const mockInformeRupInforme = jest.fn().mockResolvedValue(mockPdf);
const mockPrestacionFindOne = jest.fn();
const mockPacienteFindById = jest.fn();
const mockCdaFind = jest.fn();

const mockUploadState = {
    chunks: [] as Buffer[],
    id: new Types.ObjectId()
};

jest.mock('./hudsFiles', () => ({
    getHUDSExportarModel: () => ({
        openUploadStream: () => {
            const stream: any = new Writable({
                write(chunk, encoding, callback) {
                    mockUploadState.chunks.push(Buffer.from(chunk));
                    callback();
                }
            });
            stream.id = mockUploadState.id;
            return stream;
        }
    }),
    readFile: jest.fn()
}));

jest.mock('./exportHuds.schema', () => {
    const peticion = {
        _id: 'export-id',
        pacienteId: 'paciente-id',
        pacienteNombre: 'Paciente Test',
        prestaciones: ['prestacion-1', 'prestacion-2'],
        excluye: [],
        status: 'pending',
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
        user: { usuario: { id: 'u1', nombre: 'User' }, organizacion: 'org' },
        save: jest.fn().mockResolvedValue(true)
    };
    return {
        ExportHudsModel: {
            findById: jest.fn().mockResolvedValue(peticion)
        }
    };
});

jest.mock('../../rup/schemas/prestacion', () => ({
    Prestacion: {
        findOne: mockPrestacionFindOne,
        find: jest.fn().mockResolvedValue([
            {
                id: 'prestacion-1',
                paciente: { documento: '12345678' },
                solicitud: { fecha: new Date('2025-01-01'), tipoPrestacion: { term: 'Consulta' } }
            },
            {
                id: 'prestacion-2',
                paciente: { documento: '12345678' },
                solicitud: { fecha: new Date('2025-01-02'), tipoPrestacion: { term: 'Control' } }
            }
        ])
    }
}));

jest.mock('../../descargas/informe-rup/informe-rup', () => ({
    InformeRUP: class {
        async informe() {
            return mockInformeRupInforme();
        }
    }
}));

jest.mock('../../descargas/informe-cda/informe-cda', () => ({
    InformeCDA: class {
        async informe() {
            return Buffer.from(mockPdf);
        }
    }
}));

jest.mock('../../cda/controller/CDAPatient', () => ({
    cdaToJSON: jest.fn(),
    getCdaAdjunto: jest.fn()
}));

jest.mock('../../cda/schemas/CDAFiles', () => ({
    makeFs: jest.fn(() => ({ find: mockCdaFind }))
}));

jest.mock('../../../core-v2/mpi', () => ({
    Paciente: { findById: mockPacienteFindById }
}));

jest.mock('./exportHuds.log', () => ({
    exportHudsLog: { info: jest.fn(), error: jest.fn() }
}));

import { checkHistory, createFile } from './exportHuds.controller';
import { ExportHudsModel } from './exportHuds.schema';
import { Prestacion } from '../../rup/schemas/prestacion';

describe('exportHuds - armado del ZIP', () => {
    it('genera un zip válido con todos los PDFs', async () => {
        mockUploadState.chunks = [];

        await createFile('export-id');

        const zip = Buffer.concat(mockUploadState.chunks);
        expect(zip.length).toBeGreaterThan(0);

        const tmpFile = path.join(os.tmpdir(), `huds-export-${Date.now()}.zip`);
        fs.writeFileSync(tmpFile, zip);

        try {
            execFileSync('unzip', ['-t', tmpFile]);

            const entries = execFileSync('unzip', ['-Z1', tmpFile])
                .toString()
                .split('\n')
                .filter(name => name.trim().length > 0);

            expect(entries).toHaveLength(2);
            expect(entries.every(name => name.endsWith('.pdf'))).toBe(true);
        } finally {
            fs.unlinkSync(tmpFile);
        }
    });

    it('marca la exportación como error si falla un PDF', async () => {
        mockInformeRupInforme.mockRejectedValueOnce(new Error('connect ETIMEDOUT'));
        const peticion: any = await ExportHudsModel.findById('export-id');
        peticion.status = 'pending';

        await expect(createFile('export-id')).rejects.toThrow('connect ETIMEDOUT');

        expect(peticion.status).toBe('error');
    });
});

describe('exportHuds - checkHistory', () => {
    beforeEach(() => {
        mockPrestacionFindOne.mockReset();
        mockPacienteFindById.mockReset();
        mockCdaFind.mockReset();
    });

    it('comprueba las prestaciones seleccionadas sin consultar el historial del paciente', async () => {
        mockPrestacionFindOne.mockReturnValue({
            select: () => ({ lean: async () => ({ _id: 'prestacion-1' }) })
        });

        const hasHistory = await checkHistory({ prestaciones: ['prestacion-1'] });

        expect(hasHistory).toBe(true);
        expect(mockPrestacionFindOne).toHaveBeenCalledWith({ _id: { $in: ['prestacion-1'] } });
        expect(mockPacienteFindById).not.toHaveBeenCalled();
        expect(mockCdaFind).not.toHaveBeenCalled();
    });

    it('aplica los mismos filtros de paciente, fecha y organización a prestaciones y CDAs', async () => {
        const pacienteId = '507f1f77bcf86cd799439011';
        const vinculadoId = '507f1f77bcf86cd799439012';
        const organizacion = '507f1f77bcf86cd799439013';
        mockPacienteFindById.mockResolvedValue({
            identificadores: [{ entidad: 'ANDES', valor: vinculadoId }]
        });
        mockPrestacionFindOne.mockReturnValue({
            select: () => ({ lean: async () => null })
        });
        mockCdaFind.mockReturnValue({
            limit: () => ({ toArray: async () => [] })
        });

        const hasHistory = await checkHistory({
            pacienteId,
            fechaDesde: '2026-01-01',
            fechaHasta: '2026-01-31',
            tipoPrestacion: '123',
            organizacion,
            excluye: ['456']
        });

        expect(hasHistory).toBe(false);
        expect(mockPrestacionFindOne).toHaveBeenCalledWith(expect.objectContaining({
            'paciente.id': { $in: [vinculadoId, pacienteId] },
            'solicitud.tipoPrestacion.conceptId': '123',
            'solicitud.organizacion.id': organizacion,
            'ejecucion.fecha': {
                $gte: new Date(2026, 0, 1),
                $lte: new Date(2026, 0, 31)
            }
        }));
        expect(mockCdaFind).toHaveBeenCalledWith(expect.objectContaining({
            'metadata.prestacion.snomed.conceptId': { $nin: ['2881000013106', '456'] },
            'metadata.fecha': {
                $gte: new Date(2026, 0, 1),
                $lte: new Date(2026, 0, 31)
            }
        }));
        expect(String(mockCdaFind.mock.calls[0][0]['metadata.organizacion._id'])).toBe(organizacion);
        expect(mockCdaFind.mock.calls[0][0]['metadata.paciente'].$in.map(String)).toEqual([vinculadoId, pacienteId]);
    });
});

describe('exportHuds - filtro por organización', () => {
    it('usa el mismo filtro al generar el ZIP', async () => {
        const pacienteId = '507f1f77bcf86cd799439011';
        const organizacion = '507f1f77bcf86cd799439013';
        (ExportHudsModel.findById as jest.Mock).mockResolvedValueOnce({
            pacienteId,
            organizacion,
            prestaciones: [],
            excluye: [],
            pacienteNombre: 'Paciente Test',
            createdAt: new Date(2026, 0, 1),
            user: { usuario: { id: 'u1' } },
            save: jest.fn().mockResolvedValue(true)
        });
        mockPacienteFindById.mockResolvedValueOnce({ identificadores: [] });
        (Prestacion.find as jest.Mock).mockResolvedValueOnce([]);
        mockCdaFind.mockReturnValueOnce({ toArray: async () => [] });

        await createFile('export-id');

        expect(Prestacion.find).toHaveBeenCalledWith(expect.objectContaining({
            'solicitud.organizacion.id': organizacion
        }));
        expect(String(mockCdaFind.mock.calls[0][0]['metadata.organizacion._id'])).toBe(organizacion);
    });
});
