import { getArchivoAdjunto } from '../../../../modules/rup/controllers/rup';
import { AdjuntarDocumentoComponent } from './adjuntar-documento.component';

jest.mock('../../../../modules/rup/controllers/rup', () => ({ getArchivoAdjunto: jest.fn() }));
jest.mock('../../../../utils/pdf/puppeteer', () => ({ streamToJpegDataUri: jest.fn() }));

describe('AdjuntarDocumentoComponent', () => {
    it('propaga el error al leer una imagen adjunta', async () => {
        (getArchivoAdjunto as jest.Mock).mockRejectedValueOnce(new Error('connect ETIMEDOUT'));
        const registro = {
            valor: {
                documentos: [{ id: 'archivo', ext: 'png', descripcion: { term: 'Imagen' } }]
            }
        };
        const componente = new AdjuntarDocumentoComponent(null, registro, null, null);

        await expect(componente.process()).rejects.toThrow('connect ETIMEDOUT');
    });
});
