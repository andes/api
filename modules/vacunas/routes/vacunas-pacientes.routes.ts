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
        if (!data || !data.paciente) {
            return [];
        }

        let paciente: any = await PacienteCtr.findById(data.paciente);
        if (paciente?.idPacientePrincipal) {
            paciente = (await PacienteCtr.findById(paciente.idPacientePrincipal)) || paciente;
        }
        if (!paciente) {
            return [];
        }

        const filtros: any = { documento: paciente.documento };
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

        return [{
            _id: paciente.id,
            paciente: {
                id: paciente.id,
                nombre: paciente.nombre,
                apellido: paciente.apellido,
                documento: paciente.documento,
                fechaNacimiento: paciente.fechaNacimiento,
                fechaFallecimiento: paciente.fechaFallecimiento,
                estado: paciente.estado,
                sexo: paciente.sexo
            },
            aplicaciones,
            cantDosis: aplicaciones.length,
            inscripto: false
        }];
    }
}

export const VacunasPacientesCtr = new VacunasPacientesResource();
export const VacunasPacientesRouter = VacunasPacientesCtr.makeRoutes();
