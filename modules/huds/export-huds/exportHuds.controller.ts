import * as archiver from 'archiver';
import { cdaToJSON, getCdaAdjunto } from '../../../modules/cda/controller/CDAPatient';
import { makeFs } from '../../../modules/cda/schemas/CDAFiles';
import { InformeRUP } from '../../descargas/informe-rup/informe-rup';
import { InformeCDA } from '../../descargas/informe-cda/informe-cda';
import { Prestacion } from '../../rup/schemas/prestacion';
import { exportHudsLog } from './exportHuds.log';
import { ExportHudsModel } from './exportHuds.schema';
import { getHUDSExportarModel } from './hudsFiles';
import { Paciente } from '../../../core-v2/mpi';
import { ObjectId } from 'mongodb';
import moment = require('moment');
const pLimit = require('p-limit');

// convierte un stream a Buffer
const streamToBuffer = (stream): Promise<Buffer> => {
    return new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];

        stream.on('data', chunk => chunks.push(Buffer.from(chunk)));
        stream.on('end', () => resolve(Buffer.concat(chunks)));
        stream.on('error', reject);
    });
};

const safe = (s: string) =>
    (s || '')
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, '-') // al parecer inválidos windows/zip
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 150);

async function getHudsSearchCriteria(params: any) {
    const paciente = await Paciente.findById(params.pacienteId);
    const vinculacionesPaciente = paciente?.identificadores
        ?.filter(item => item.entidad === 'ANDES' && item.valor?.length)
        ?.map(item => item.valor);

    const idsPaciente = vinculacionesPaciente?.length
        ? [...vinculacionesPaciente, params.pacienteId]
        : [params.pacienteId];

    const query: any = {
        'paciente.id': { $in: idsPaciente },
        'estadoActual.tipo': 'validada'
    };

    let fechaCondicion = null;
    if (params.fechaDesde && params.fechaHasta) {
        fechaCondicion = {
            $gte: moment(params.fechaDesde).toDate(),
            $lte: moment(params.fechaHasta).toDate()
        };
        query['ejecucion.fecha'] = fechaCondicion;
    }

    if (params.tipoPrestacion) {
        query['solicitud.tipoPrestacion.conceptId'] = params.tipoPrestacion;
    }
    if (params.organizacion) {
        query['solicitud.organizacion.id'] = params.organizacion;
    }

    // CDAFiles usa el driver de MongoDB: sus ids no se convierten como en Mongoose.
    const idsPacienteObjectId = idsPaciente
        .map(id => id?.toString())
        .filter(id => ObjectId.isValid(id))
        .map(id => new ObjectId(id));

    const queryCda: any = {
        'metadata.paciente': { $in: idsPacienteObjectId },
        'metadata.prestacion.snomed.conceptId': { $ne: '2881000013106' }
    };

    if (fechaCondicion) {
        queryCda['metadata.fecha'] = fechaCondicion;
    }
    if (params.organizacion) {
        queryCda['metadata.organizacion._id'] = new ObjectId(params.organizacion.toString());
    }

    return { query, queryCda };
}

export async function checkHistory(params: any): Promise<boolean> {
    if (params.prestaciones?.length) {
        const existePrestacion = await Prestacion.findOne({ _id: { $in: params.prestaciones } }).select({ _id: 1 }).lean();
        return !!existePrestacion;
    }

    const { query, queryCda } = await getHudsSearchCriteria(params);
    const prestacion = await Prestacion.findOne(query).select({ _id: 1 }).lean();
    if (prestacion) {
        return true;
    }

    if (params.excluye?.length) {
        queryCda['metadata.prestacion.snomed.conceptId'] = {
            $nin: ['2881000013106', ...params.excluye]
        };
    }
    const cdaFiles = makeFs();
    const cdas = await cdaFiles.find(queryCda).limit(1).toArray();
    return cdas.length > 0;
}

const MAX_TRIES = 3;
const EXPORT_TIMEOUT_MS = 1000 * 60 * 4; // 4 minutos por pedido (menor al timeout general del scheduler)

export function exportHuds(data, user) {
    const obj = new ExportHudsModel({
        fechaDesde: data.fechaDesde,
        fechaHasta: data.fechaHasta,
        pacienteId: data.pacienteId,
        pacienteNombre: data.pacienteNombre,
        createdAt: moment().toDate(),
        updatedAt: moment().toDate(),
        expiredAt: moment().add(2, 'd').toDate(),
        tries: 0,
        tipoPrestacion: data.tipoPrestacion,
        prestaciones: data.prestaciones,
        excluye: data.excluye,
        organizacion: data.organizacion,
        user
    });
    return obj.save();
}

export async function exportHudsPending(options: { onlyToday?: boolean } = {}) {
    const query: any = {
        status: 'pending'
    };

    if (options.onlyToday) {
        query.createdAt = {
            $gte: moment().startOf('day').toDate(),
            $lte: moment().endOf('day').toDate()
        };
    }

    const pendientes: any[] = await ExportHudsModel.find(query).sort({ tries: 1, createdAt: 1 });

    for (const peticion of pendientes) {
        try {
            await createFile(peticion._id);
        } catch (err) {
            // El error ya es registrado y actualizado en createFile; continuamos con el siguiente pedido
        }
    }
}

export async function createFile(idExportHuds) {
    const peticionExport: any = await ExportHudsModel.findById(idExportHuds);

    if (!peticionExport || (peticionExport.status && peticionExport.status !== 'pending')) {
        return;
    }

    const today = moment().toDate();
    const isExpired = peticionExport.expiredAt && today > peticionExport.expiredAt;
    const currentTries = peticionExport.tries || 0;

    if (isExpired || currentTries >= MAX_TRIES) {
        peticionExport.status = 'error';
        peticionExport.updatedAt = new Date();
        await peticionExport.save();

        exportHudsLog.error('Exportar HUDS', {
            idExportHuds: peticionExport._id,
            tries: currentTries,
            expiredAt: peticionExport.expiredAt,
            usuario: peticionExport.user?.usuario,
            organizacion: peticionExport.user?.organizacion
        }, new Error('Expirado o máximo de intentos alcanzado'));
        return;
    }

    // Incrementamos tries antes de procesar para que, si el proceso muere por OOM o kill del scheduler,
    // el intento quede contabilizado y no bloquee indefinidamente los siguientes pedidos de la cola.
    peticionExport.tries = currentTries + 1;
    peticionExport.updatedAt = new Date();
    await peticionExport.save();

    try {
        await withTimeout(
            buildExportFile(peticionExport),
            EXPORT_TIMEOUT_MS,
            `Timeout exportando HUDS (${idExportHuds})`
        );
    } catch (error) {
        peticionExport.status = 'error';
        peticionExport.updatedAt = new Date();
        await peticionExport.save();

        exportHudsLog.error('Exportar HUDS', {
            idExportHuds: peticionExport._id,
            tries: peticionExport.tries,
            usuario: peticionExport.user?.usuario,
            organizacion: peticionExport.user?.organizacion
        }, error);

        throw error;
    }
}

function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMessage: string): Promise<T> {
    let timer: NodeJS.Timeout;
    const timeoutPromise = new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(timeoutMessage)), ms);
    });
    return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

async function buildExportFile(peticionExport: any) {
    let prestaciones: any[] = [];
    let cdas = [];

    if (peticionExport.prestaciones?.length) {
        prestaciones = await Prestacion.find({
            _id: { $in: peticionExport.prestaciones }
        });
    } else {
        const { query, queryCda } = await getHudsSearchCriteria(peticionExport);
        prestaciones = await Prestacion.find(query);
        const cdaFiles = makeFs();
        cdas = await cdaFiles.find(queryCda).toArray();
    }

    const fecha = moment(peticionExport.createdAt).format('YYYY-MM-DD');

    const archive = archiver('zip', {
        zlib: { level: 3 } // nivel de compresión (0-9)
    });

    archive.on('warning', (warning) => {
        exportHudsLog.error('warning creando archivo .zip', {}, warning);
    });

    const metadata = {
        user: peticionExport.user
    };

    const options = {
        filename: `HUDS-${safe(peticionExport.pacienteNombre || '')}-${fecha}`,
        contentType: 'application/zip',
        metadata
    };

    const HudsFiles = getHUDSExportarModel();

    const objectLog = {
        usuario: peticionExport.user?.usuario,
        huds: options.filename,
        organizacion: peticionExport.user?.organizacion
    };

    const uploadStream = HudsFiles.openUploadStream(
        options.filename,
        {
            contentType: options.contentType,
            metadata: options.metadata
        }
    );

    const stored = new Promise<void>((resolve, reject) => {

        uploadStream.on('error', reject);
        uploadStream.on('finish', async () => {
            try {
                peticionExport.idHudsFiles = uploadStream.id;
                peticionExport.status = 'completed';
                peticionExport.updatedAt = new Date();

                await peticionExport.save();

                resolve();
            } catch (error) {
                reject(error);
            }
        });

        archive.on('error', reject);
    });
    // La escritura puede fallar antes de que termine la generación de PDFs.
    stored.catch(() => undefined);

    archive.pipe(uploadStream);

    exportHudsLog.info('exportaHuds', objectLog);

    const limit = pLimit(2);

    const getData = async () => {
        let firstError: any;
        await Promise.all(
            prestaciones.map((prestacion: any) => limit(async () => {
                try {
                    const informe = new InformeRUP(
                        prestacion.id,
                        null,
                        peticionExport.user
                    );

                    const pdfBuffer: Buffer = await informe.informe();

                    const nombreArchivo = peticionExport.prestaciones?.length
                        ? prestacion.paciente.documento
                        : prestacion.solicitud.tipoPrestacion.term;

                    const fechaArchivo = moment(
                        prestacion.solicitud.fecha
                    ).format('YYYY-MM-DD-HHmmss');

                    archive.append(pdfBuffer, {
                        name: `${fechaArchivo} - ${safe(nombreArchivo)}.pdf`
                    });

                } catch (error) {
                    exportHudsLog.error(
                        'Crear pdf',
                        objectLog,
                        error
                    );
                    firstError = firstError || error;
                }
            }))
        );
        if (firstError) {
            throw firstError;
        }
    };

    const getCdas = async (excluye: string[]) => {
        let firstError: any;
        await Promise.all(
            cdas.map((cda: any) => limit(async () => {
                const conceptId = cda.metadata?.prestacion?.snomed?.conceptId;

                if (excluye.includes(conceptId)) {
                    return;
                }

                if (cda.metadata.adjuntos?.length > 0) {
                    const realName = cda.metadata.adjuntos[0].id;

                    try {
                        const fileCda = await getCdaAdjunto(
                            cda,
                            realName
                        );

                        if (!fileCda?.stream) {
                            return;
                        }

                        const cdaBuffer = await streamToBuffer(fileCda.stream);
                        if (!cdaBuffer?.length) {
                            throw new Error(`CDA adjunto vacío ${cda._id}`);
                        }

                        archive.append(cdaBuffer, {
                            name:
                                `${moment(cda.metadata.fecha)
                                    .format('YYYY-MM-DD-HHmmss')} - ` +
                                `${safe(cda.metadata.prestacion?.snomed?.term || 'CDA')}.pdf`
                        });
                    } catch (error) {
                        exportHudsLog.error(
                            'Crear cda',
                            objectLog,
                            error
                        );
                        firstError = firstError || error;
                    }
                    return;
                }

                if (conceptId && conceptId !== '33879002') {
                    try {
                        const cdaData: any = await cdaToJSON(cda._id);

                        const codificacion = cdaData?.ClinicalDocument
                            ?.component?.structuredBody?.component?.section;

                        if (!codificacion) {
                            exportHudsLog.error(
                                'Crear informe cda',
                                objectLog,
                                new Error('CDA sin codificación')
                            );
                            return;
                        }

                        cda.metadata.codificacion = codificacion;

                        const informe = new InformeCDA(
                            cda.metadata,
                            peticionExport.user?.usuario
                        );

                        const pdfBuffer: Buffer = await informe.informe();
                        if (!pdfBuffer?.length) {
                            throw new Error(`PDF vacío para CDA ${cda._id}`);
                        }

                        const fechaArchivo = moment(
                            cda.metadata.fecha
                        ).format('YYYY-MM-DD-HHmmss');

                        const nombreArchivo =
                            cda.metadata.prestacion.snomed.term;

                        archive.append(pdfBuffer, {
                            name:
                                `${fechaArchivo} - ` +
                                `${safe(nombreArchivo)}.pdf`
                        });

                    } catch (error) {
                        exportHudsLog.error(
                            'Crear informe cda',
                            objectLog,
                            error
                        );
                        firstError = firstError || error;
                    }
                }
            }))
        );
        if (firstError) {
            throw firstError;
        }
    };

    try {
        await getData();
        await getCdas(peticionExport.excluye || []);
        await archive.finalize();
        await stored; // No marcamos "completed" hasta que GridFS haya terminado efectivamente de recibir y guardar el ZIP
    } catch (error) {
        (uploadStream as any).abort?.();
        throw error;
    }
}
