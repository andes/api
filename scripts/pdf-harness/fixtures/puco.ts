import { Fixtures } from './tipos';
import { ConstanciaPuco } from '../../../modules/descargas/puco/constancia-puco';

/* Constancia PUCO / SUMAR con datos ficticios. El informe no consulta Mongo: alcanza con un req falso. */

const persona = { nombre: 'PÉREZ GONZÁLEZ, JUAN CARLOS', dni: '30123456' };

// Mismas opciones que la ruta /constanciaPuco en modules/descargas/routes/descargas.ts
const opciones = { margin: { top: '3cm' } };

export const FIXTURES: Fixtures = {
    'puco-constancia': {
        crear: () => new ConstanciaPuco({
            body: { ...persona, codigoFinanciador: '927001', financiador: 'INSTITUTO DE SEGURIDAD SOCIAL DEL NEUQUEN', claveBeneficiario: '' }
        }),
        opciones
    },
    'puco-sumar': {
        crear: () => new ConstanciaPuco({
            body: { ...persona, codigoFinanciador: '', financiador: 'Programa SUMAR', claveBeneficiario: 'B-0099887766' }
        }),
        opciones
    }
};
