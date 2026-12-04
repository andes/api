import { InformePDF, InformePdfOptions } from '../../../modules/descargas/model/informe.class';

/** Cada archivo de este directorio exporta `FIXTURES`. `opciones` replica lo que pasa la ruta real
 *  (modules/descargas/routes/descargas.ts), así el informe sale con los mismos márgenes que en producción. */
export type Fixtures = Record<string, { crear: () => InformePDF; opciones?: InformePdfOptions }>;
