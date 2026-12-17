import * as mongoose from 'mongoose';

const { GridFSBucket } = mongoose.mongo;

export function makeFs() {
    return new GridFSBucket(mongoose.connection.db, {
        bucketName: 'ProfesionalesImagenes'
    });
}
