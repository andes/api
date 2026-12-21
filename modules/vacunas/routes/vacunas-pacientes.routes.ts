import { MongoQuery, ResourceBase } from '@andes/core';
import { Auth } from '../../../auth/auth.class';
import { PacienteCtr } from '../../../core-v2/mpi/paciente/paciente.routes';
import { vacunas } from '../schemas/vacunas';
import { VacunasPacientes } from '../schemas/vacunas-pacientes.schema';

class VacunasPacientesResource extends ResourceBase {
    Model = VacunasPacientes;
    middlewares = [Auth.authenticate()];
    resourceName = 'vacunas-pacientes';
    searchFileds = {
        paciente: {
            field: 'paciente.id',
            fn: MongoQuery.equalMatch
        },
        vacuna: {
            field: 'aplicaciones.vacuna.id',
            fn: MongoQuery.equalMatch
        }
    };

    /**
     * Busca las aplicaciones del paciente en la colección `nomivac`
     * (misma fuente que usa el endpoint /modules/vacunas/paciente/:id)
     * y las devuelve con la estructura de carnet que espera la app.
     */
    public async search(data: any, options: any = {}, req?: any) {
        if (!data || (!data.paciente && !data.documento)) {
            return [];
        }

        // En MPI un paciente puede estar vinculado a otros registros.
        // Recolectamos todos los pacientes relacionados para buscar con sus documentos y sexos.
        const pacientes: any[] = [];
        const idsProcesados = new Set<string>();
        const agregarPaciente = async (id: any) => {
            if (!id) {
                return;
            }
            const key = String(id);
            if (idsProcesados.has(key)) {
                return;
            }
            idsProcesados.add(key);
            const paciente = await PacienteCtr.findById(id);
            if (!paciente) {
                return;
            }
            pacientes.push(paciente);
            if (paciente.idPacientePrincipal) {
                await agregarPaciente(paciente.idPacientePrincipal);
            }
            for (const ident of paciente.identificadores || []) {
                if (ident?.entidad === 'ANDES' && ident?.valor) {
                    await agregarPaciente(ident.valor);
                }
            }
        };

        if (data.paciente) {
            await agregarPaciente(data.paciente);
        }

        const condiciones: any[] = [];
        for (const paciente of pacientes) {
            if (!paciente.documento) {
                continue;
            }
            const cond: any = { documento: paciente.documento };
            if (paciente.sexo) {
                cond.sexo = paciente.sexo;
            }
            if (!condiciones.some(c => c.documento === cond.documento && c.sexo === cond.sexo)) {
                condiciones.push(cond);
            }
        }

        if (data.documento) {
            const cond: any = { documento: data.documento };
            if (data.sexo) {
                cond.sexo = data.sexo;
            }
            if (!condiciones.some(c => c.documento === cond.documento && c.sexo === cond.sexo)) {
                condiciones.push(cond);
            }
        }

        if (!condiciones.length) {
            return [];
        }

        // La colección nomivac no tiene el id del paciente, solo documento y sexo.
        const filtros: any = condiciones.length === 1 ? condiciones[0] : { $or: condiciones };
        if (data.vacuna) {
            filtros.codigo = data.vacuna;
        }

        const documentos = await vacunas.find(filtros).sort({ fechaAplicacion: -1 });
        const aplicaciones = documentos.map((v: any) => ({
            idPrestacion: undefined,
            fechaAplicacion: v.fechaAplicacion,
            vacuna: {
                id: v._id,
                nombre: v.vacuna,
                codigo: v.codigo
            },
            dosis: {
                orden: v.ordenDosis,
                nombre: v.dosis,
                codigo: ''
            },
            esquema: {
                nombre: v.esquema || '',
                codigo: v.codigoEsquema
            },
            condicion: {
                nombre: v.condicion || '',
                codigo: v.codigoCondicion
            },
            lote: v.lote,
            enDomicilio: v.enDomicilio,
            organizacion: {
                nombre: v.efector || ''
            }
        }));

        let pacienteResumen = pacientes[0];
        if (pacienteResumen?.idPacientePrincipal) {
            pacienteResumen = pacientes.find(p => String(p.id) === String(pacienteResumen.idPacientePrincipal)) || pacienteResumen;
        }
        if (!pacienteResumen) {
            pacienteResumen = {
                documento: data.documento,
                sexo: data.sexo
            };
        }

        return [{
            _id: pacienteResumen.id,
            paciente: {
                id: pacienteResumen.id,
                nombre: pacienteResumen.nombre,
                apellido: pacienteResumen.apellido,
                documento: pacienteResumen.documento,
                fechaNacimiento: pacienteResumen.fechaNacimiento,
                fechaFallecimiento: pacienteResumen.fechaFallecimiento,
                estado: pacienteResumen.estado,
                sexo: pacienteResumen.sexo
            },
            aplicaciones,
            cantDosis: aplicaciones.length,
            inscripto: false
        }];
    }
}

export const VacunasPacientesCtr = new VacunasPacientesResource();
export const VacunasPacientesRouter = VacunasPacientesCtr.makeRoutes();
