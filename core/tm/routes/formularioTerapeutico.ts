import { MongoQuery, ResourceBase } from '@andes/core';
import { Auth } from './../../../auth/auth.class';
import { FormularioTerapeutico } from '../schemas/formularioTerapeutico';

class FormularioTerapeuticoResource extends ResourceBase {
    Model = FormularioTerapeutico;
    resourceName = 'formularioTerapeutico';
    keyId = '_id';
    searchFileds = {
        ftpSistema: MongoQuery.partialString,
        ftpFuncion: MongoQuery.partialString,
        ftpGrupoFarmacologico: MongoQuery.partialString,
        nivelComplejidad: MongoQuery.partialString,
        especialidad: MongoQuery.partialString,
        carroEmergencia: MongoQuery.partialString,
        medicamento: MongoQuery.partialString,
        principioActivo: MongoQuery.partialString,
        via: MongoQuery.partialString,
        formaFarmaceutica: MongoQuery.partialString,
        snomed: MongoQuery.partialString
    };
    middlewares = [Auth.authenticate()];
}

export const FormularioTerapeuticoCtr = new FormularioTerapeuticoResource({});
module.exports = FormularioTerapeuticoCtr.makeRoutes();
