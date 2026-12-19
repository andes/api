import { MapaAgendaColores, MapaAgendaColoresSchema } from './mapa-agenda-colores.schema';

const concepto = { conceptId: '123', term: 'Procedimiento de prueba' };

function nuevoDoc(data: any): any {
    return new MapaAgendaColores(data);
}

describe('MapaAgendaColoresSchema global', () => {
    it('no declara alcance, organizacion ni profesional', () => {
        expect(MapaAgendaColoresSchema.path('alcance')).toBeUndefined();
        expect(MapaAgendaColoresSchema.path('organizacion')).toBeUndefined();
        expect(MapaAgendaColoresSchema.path('profesional')).toBeUndefined();
    });

    it('valida un documento mínimo y activo por defecto', () => {
        const doc = nuevoDoc({ concepto, color: '#2196f3' });
        expect(doc.validateSync()).toBeUndefined();
        expect(doc.activo).toBe(true);
        expect(doc.color).toBe('#2196F3');
    });

    it('rechaza color no hexadecimal', () => {
        const doc = nuevoDoc({ concepto, color: 'azul' });
        expect(doc.validateSync()?.errors.color).toBeDefined();
    });

    it('exige conceptId y term del concepto', () => {
        expect(nuevoDoc({ concepto: {}, color: '#FFF' }).validateSync()).toBeDefined();
        expect(nuevoDoc({ color: '#FFF' }).validateSync()).toBeDefined();
    });

    it('declara índice único por concepto.conceptId', () => {
        const index = (MapaAgendaColoresSchema.indexes() as any)
            .find((entry: any) => entry[0] && entry[0]['concepto.conceptId'] === 1);
        expect(index?.[1]).toMatchObject({ unique: true });
    });
});
