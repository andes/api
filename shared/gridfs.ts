import * as mongoose from 'mongoose';

const GridFSBucketCtor = mongoose.mongo.GridFSBucket;
type GridFSBucket = InstanceType<typeof GridFSBucketCtor>;

export function createGridFSBucket(bucketName: string): GridFSBucket {
    return new GridFSBucketCtor(mongoose.connection.db, {
        bucketName
    });
}
