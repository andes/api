/* Renderiza los informes de prueba (y los capturados con PDF_DUMP_DIR) con el pipeline real de InformePDF.
 *
 *   npx ts-node --transpile-only scripts/pdf-harness/run.ts [--out dir] [--dumps dir] [filtro...]
 *
 * Sale un PDF por informe en --out (por defecto scripts/pdf-harness/out), más manifest.json con los márgenes
 * de cada uno. metrics.py los mide.
 */
import './sin-mongo';
import * as fs from 'fs';
import * as path from 'path';
import { cargarFixtures } from './fixtures';
import { InformePDF, InformePdfOptions } from '../../modules/descargas/model/informe.class';
import { closePdfBrowser } from '../../utils/pdf/puppeteer';

class DumpedInforme extends InformePDF {
    constructor(private dump: { header?: string; body: string; footer?: string; css?: string }) {
        super();
    }
    async process() {
        this.data = { header: this.dump.header, body: this.dump.body, footer: this.dump.footer, css: this.dump.css };
    }
}

// Márgenes efectivos en cm (los mismos defaults que InformePDF.getDefaultOptions), para que metrics.py separe zonas.
function margenesCm(opciones: InformePdfOptions) {
    const cm = (v: string, def: number) => {
        if (!v) {
            return def;
        }
        const n = parseFloat(v);
        return v.endsWith('mm') ? n / 10 : v.endsWith('in') ? n * 2.54 : v.endsWith('px') ? n / 37.8 : n;
    };
    return { top: cm(opciones?.margin?.top, 6), bottom: cm(opciones?.margin?.bottom, 3.5) };
}

function arg(name: string, fallback: string) {
    const i = process.argv.indexOf(name);
    return i > -1 ? process.argv[i + 1] : fallback;
}

async function main() {
    const out = arg('--out', path.join(__dirname, 'out'));
    const dumps = arg('--dumps', '');
    const filtros = process.argv.slice(2).filter((a, i, all) => !a.startsWith('--') && !all[i - 1]?.startsWith('--'));
    fs.mkdirSync(out, { recursive: true });

    const casos: [string, () => InformePDF, any][] = Object.entries(cargarFixtures()).map(([n, f]) => [n, f.crear, f.opciones]);
    if (dumps) {
        for (const file of fs.readdirSync(dumps).filter(f => f.endsWith('.json'))) {
            const dump = JSON.parse(fs.readFileSync(path.join(dumps, file), 'utf8'));
            casos.push([`dump-${path.basename(file, '.json')}`, () => new DumpedInforme(dump.data), dump.options]);
        }
    }

    const manifiestoPath = path.join(out, 'manifest.json');
    const manifiesto = fs.existsSync(manifiestoPath) ? JSON.parse(fs.readFileSync(manifiestoPath, 'utf8')) : {};
    let fallas = 0;
    for (const [nombre, crear, opciones] of casos) {
        if (filtros.length && !filtros.some(f => nombre.includes(f))) {
            continue;
        }
        try {
            const pdf = await crear().informe(opciones);
            fs.writeFileSync(path.join(out, `${nombre}.pdf`), pdf);
            manifiesto[`${nombre}.pdf`] = margenesCm(opciones);
            process.stdout.write(`ok   ${nombre} (${pdf.length} bytes)\n`);
        } catch (e) {
            fallas++;
            process.stderr.write(`FAIL ${nombre}: ${e.message}\n`);
        }
    }
    fs.writeFileSync(manifiestoPath, JSON.stringify(manifiesto, null, 2));
    await closePdfBrowser();
    process.exit(fallas ? 1 : 0);
}

main();
