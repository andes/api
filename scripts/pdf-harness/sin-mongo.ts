// El harness no usa base de datos, pero importar los informes registra modelos de Mongoose, y algún schema
// llama a createIndex() al cargarse. Sin conexión esa operación queda en cola y a los 10 s rechaza y tira el
// proceso. Se apaga la creación automática y se deja la cola sin vencimiento: run.ts termina con process.exit.
import * as mongoose from 'mongoose';

mongoose.set('autoIndex', false);
mongoose.set('autoCreate', false);
mongoose.set('bufferTimeoutMS', 24 * 60 * 60 * 1000);
