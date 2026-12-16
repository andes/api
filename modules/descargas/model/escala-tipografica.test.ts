import * as fs from 'fs';
import * as path from 'path';
import * as scss from 'sass';

/*  Guarda de regresión del formato de los informes PDF: todo tamaño de letra tiene que salir de la escala de
    templates/_base/_tipografia.scss. Antes cada informe mezclaba px, rem, cm y `smaller`, y el mismo texto salía
    en tamaños distintos según el informe o según la zona de la hoja. */

const RAIZ = path.join(__dirname, '../../..');
const DESCARGAS = path.join(RAIZ, 'modules/descargas');
const ESCALA = ['7pt', '8pt', '9pt', '10pt', '12pt', '24pt'];
const PERMITIDOS = [...ESCALA, 'inherit'];

function archivos(dir: string, filtro: RegExp): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
        const ruta = path.join(dir, e.name);
        return e.isDirectory() ? archivos(ruta, filtro) : filtro.test(e.name) ? [ruta] : [];
    });
}

// Las hojas de estilo que usa algún informe (stylesUrl con getAssetsURL('templates/...scss')).
function hojasDeInformes(): string[] {
    const hojas = new Set<string>();
    for (const ts of archivos(DESCARGAS, /\.ts$/).filter(f => !f.endsWith('.test.ts'))) {
        for (const m of fs.readFileSync(ts, 'utf8').matchAll(/getAssetsURL\('(templates\/[^']+\.scss)'\)/g)) {
            hojas.add(m[1]);
        }
    }
    return [...hojas].sort();
}

describe('escala tipográfica de los informes PDF', () => {
    const hojas = hojasDeInformes();

    it('encuentra las hojas de estilo de los informes', () => {
        expect(hojas).toContain('templates/rup/informes/sass/main.scss');
        expect(hojas.length).toBeGreaterThanOrEqual(10);
    });

    it.each(hojas)('%s usa solo tamaños de la escala', (hoja) => {
        const css = scss.compile(path.join(RAIZ, hoja), { logger: scss.Logger.silent }).css;
        const tamanios = [...css.matchAll(/font-size:\s*([^;}]+)/g)].map(m => m[1].replace('!important', '').trim());
        const fueraDeEscala = tamanios.filter(t => !PERMITIDOS.includes(t));
        expect(fueraDeEscala).toEqual([]);
    });

    it.each(hojas)('%s usa solo pesos 400 y 700 (las fuentes de la imagen no tienen otros)', (hoja) => {
        const css = scss.compile(path.join(RAIZ, hoja), { logger: scss.Logger.silent }).css;
        const pesos = [...css.matchAll(/font-weight:\s*([^;}]+)/g)].map(m => m[1].trim());
        expect(pesos.filter(p => !['400', '700', 'normal', 'bold', 'inherit'].includes(p))).toEqual([]);
    });

    it('los templates de los informes no fijan tamaños inline ni usan <font>', () => {
        const conTamanioInline = archivos(DESCARGAS, /\.ts$/)
            .filter(f => !f.endsWith('.test.ts') && !f.endsWith('informe.class.ts'))
            .filter(f => /font-size\s*:|<font[\s>]/i.test(fs.readFileSync(f, 'utf8')))
            .map(f => path.relative(RAIZ, f));
        expect(conTamanioInline).toEqual([]);
    });
});
