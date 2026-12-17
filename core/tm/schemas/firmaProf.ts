import * as mongoose from 'mongoose';

const { GridFSBucket } = mongoose.mongo;

export function makeFsFirma() {
    return new GridFSBucket(mongoose.connection.db, {
        bucketName: 'ProfesionalesFirma'
    });
}
