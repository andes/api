/* Renderiza los informes de prueba (y los capturados con PDF_DUMP_DIR) con el pipeline real de InformePDF.
 *
 *   npx ts-node --transpile-only scripts/pdf-harness/run.ts [--out dir] [--dumps dir] [filtro...]
 *
 * Sale un PDF por informe en --out (por defecto scripts/pdf-harness/out). metrics.py los mide.
 */
import './sin-mongo';
import * as fs from 'fs';
import * as path from 'path';
import { FIXTURES } from './fixtures';
import { InformePDF } from '../../modules/descargas/model/informe.class';
import { closePdfBrowser } from '../../utils/pdf/puppeteer';

class DumpedInforme extends InformePDF {
    constructor(private dump: { header?: string; body: string; footer?: string; css?: string }) {
        super();
    }
    async process() {
        this.data = { header: this.dump.header, body: this.dump.body, footer: this.dump.footer, css: this.dump.css };
    }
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

    const casos: [string, () => InformePDF, any][] = Object.entries(FIXTURES).map(([n, f]) => [n, f.crear, f.opciones]);
    if (dumps) {
        for (const file of fs.readdirSync(dumps).filter(f => f.endsWith('.json'))) {
            const dump = JSON.parse(fs.readFileSync(path.join(dumps, file), 'utf8'));
            casos.push([`dump-${path.basename(file, '.json')}`, () => new DumpedInforme(dump.data), dump.options]);
        }
    }

    let fallas = 0;
    for (const [nombre, crear, opciones] of casos) {
        if (filtros.length && !filtros.some(f => nombre.includes(f))) {
            continue;
        }
        try {
            const pdf = await crear().informe(opciones);
            fs.writeFileSync(path.join(out, `${nombre}.pdf`), pdf);
            console.log(`ok   ${nombre} (${pdf.length} bytes)`);
        } catch (e) {
            fallas++;
            console.error(`FAIL ${nombre}: ${e.message}`);
        }
    }
    await closePdfBrowser();
    process.exit(fallas ? 1 : 0);
}

main();
