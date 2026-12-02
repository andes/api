import { setupUpMongo } from '@andes/unit-test';
import { Types } from 'mongoose';
import { ambitoOrigenValido, filtroAmbitoOrigen } from './ambito-origen';
import { Prestacion } from './schemas/prestacion';

describe('ambitoOrigenValido', () => {
    it.each(['ambulatorio', 'internacion', 'guardia'])('acepta %s', ambito => {
        expect(ambitoOrigenValido(ambito)).toBe(true);
    });

    it.each(['internado', 'desconocido', '', null, undefined, 1])('rechaza %p', ambito => {
        expect(ambitoOrigenValido(ambito)).toBe(false);
    });
});

describe('filtroAmbitoOrigen', () => {
    setupUpMongo();

    const turno = new Types.ObjectId();
    const crear = (ambitoOrigen: string, conTurno: boolean) => Prestacion.collection.insertOne({
        solicitud: { ambitoOrigen, turno: conTurno ? turno : null }
    });

    beforeAll(async () => {
        await crear('ambulatorio', true); // turno de consultorio, ámbito por defecto
        await crear('internacion', true); // turno iniciado con ámbito internación
        await crear('guardia', true); // turno iniciado con ámbito guardia
        await crear('ambulatorio', false); // fuera de agenda
        await crear('internacion', false); // mapa de camas
    });

    const buscar = (filtro) => Prestacion.collection.find(filtro).toArray();

    it('sin incluirConTurno filtra solo por ámbito, como en master', async () => {
        const res = await buscar(filtroAmbitoOrigen('ambulatorio'));
        expect(res).toHaveLength(2);
        expect(res.every(p => p.solicitud.ambitoOrigen === 'ambulatorio')).toBe(true);
    });

    it('con incluirConTurno suma los turnos iniciados con otro ámbito', async () => {
        const res = await buscar(filtroAmbitoOrigen('ambulatorio', true));
        expect(res.map(p => p.solicitud.ambitoOrigen).sort()).toEqual(['ambulatorio', 'ambulatorio', 'guardia', 'internacion']);
    });

    it('con incluirConTurno deja afuera internación sin turno (mapa de camas)', async () => {
        const res = await buscar(filtroAmbitoOrigen('ambulatorio', true));
        expect(res.some(p => p.solicitud.ambitoOrigen === 'internacion' && p.solicitud.turno === null)).toBe(false);
    });
});
