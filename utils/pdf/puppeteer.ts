import puppeteer, { Browser, Page, PDFOptions } from 'puppeteer';
import * as sharp from 'sharp';

type ImgOpts = {
    maxWidth?: number; // px
    quality?: number; // JPEG/WebP 60-85
    format?: 'jpeg' | 'webp';
};

/* Convierte un stream de imagen a un data URI de JPEG optimizado para web (rotado, redimensionado y comprimido).
    De esta manera se puede mostrar en el PDF sin que pese demasiado ni consuma mucha memoria
*/
export async function streamToJpegDataUri(
    stream: NodeJS.ReadableStream,
    opts: ImgOpts = {}
): Promise<string> {
    const maxWidth = opts.maxWidth ?? 1200;
    const quality = opts.quality ?? 60;

    const transformer = sharp()
        .rotate()
        .resize({ width: maxWidth, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality, mozjpeg: true });

    const buf: Buffer = await new Promise((resolve, reject) => {
        const chunks: Buffer[] = [];
        transformer.on('data', (c) => chunks.push(c as Buffer));
        transformer.on('end', () => resolve(Buffer.concat(chunks)));
        transformer.on('error', reject);
        stream.on('error', reject);
        stream.pipe(transformer);
    });

    return `data:image/jpeg;base64,${buf.toString('base64')}`;
}

// --------------------------------------------------------------

type PdfOpts = {
    format?: 'A4' | 'Letter';
    margin?: { top?: string; right?: string; bottom?: string; left?: string };
    headerTemplate?: string;
    footerTemplate?: string;
    timeoutMs?: number;
    landscape?: boolean;
    printBackground?: boolean;
    preferCSSPageSize?: boolean;
};

const MAX_CONCURRENT_RENDERS = Number(process.env.PDF_MAX_CONCURRENT_RENDERS || 2);
const ACQUIRE_TIMEOUT_MS = Number(process.env.PDF_ACQUIRE_TIMEOUT_MS || 60_000);
const DEFAULT_RENDER_TIMEOUT_MS = 180_000;

let browserPromise: Promise<Browser> | null = null;
let activeRenders = 0;

interface Waiter {
    resolve: () => void;
    reject: (error: Error) => void;
    timer: NodeJS.Timeout;
}

const pendingWaiters: Waiter[] = [];

function getBrowser(): Promise<Browser> {
    if (browserPromise) {
        return browserPromise;
    }

    browserPromise = puppeteer.launch({
        headless: true,
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
        ],
    }).then((browser) => {
        browser.on('disconnected', () => {
            browserPromise = null;
        });
        return browser;
    }).catch((error) => {
        browserPromise = null;
        throw error;
    });

    return browserPromise;
}

function acquireSlot(): Promise<void> {
    if (activeRenders < MAX_CONCURRENT_RENDERS) {
        activeRenders++;
        return Promise.resolve();
    }

    return new Promise<void>((resolve, reject) => {
        const waiter: Waiter = {
            resolve,
            reject,
            timer: setTimeout(() => {
                const index = pendingWaiters.indexOf(waiter);
                if (index >= 0) {
                    pendingWaiters.splice(index, 1);
                }
                reject(new Error('Timeout esperando slot para generar PDF'));
            }, ACQUIRE_TIMEOUT_MS)
        };
        pendingWaiters.push(waiter);
    });
}

function releaseSlot() {
    const next = pendingWaiters.shift();
    if (next) {
        clearTimeout(next.timer);
        next.resolve();
    } else {
        activeRenders--;
    }
}

export async function closePdfBrowser() {
    if (!browserPromise) {
        return;
    }
    const browser = await browserPromise.catch(() => null);
    browserPromise = null;
    if (browser) {
        try {
            await browser.close();
        } catch {
            // el proceso está terminando
        }
    }
}

// Ancho de la hoja en px CSS (96 por pulgada), que es el ancho con el que Chromium dibuja header y footer.
const ANCHO_HOJA_PX = { A4: { vertical: 794, apaisada: 1123 }, Letter: { vertical: 816, apaisada: 1056 } };

/* Chromium deja encima del header (y debajo del footer) un espacio propio de ~0.52cm; se suma ese espacio
   más un respiro para que el cuerpo nunca toque el header/footer. */
const ESPACIO_TEMPLATE_CM = 0.7;

function aCm(valor: string): number {
    if (!valor) {
        return 0;
    }
    const n = parseFloat(valor);
    if (valor.endsWith('mm')) {
        return n / 10;
    }
    if (valor.endsWith('in')) {
        return n * 2.54;
    }
    if (valor.endsWith('px')) {
        return n * 2.54 / 96;
    }
    return n;
}

/* El header y el footer se dibujan dentro de los márgenes: si su contenido es más alto que el margen, Chromium
   los superpone con el cuerpo (un efector sin logo con nombre largo, una internación o varias matrículas alcanzan).
   Por eso se mide cada template al ancho de la hoja y el margen pasa a ser el mayor entre el pedido y el que
   hace falta. */
async function medirAltoCm(page: Page, template: string, anchoPx: number): Promise<number> {
    if (!template || template === '<span></span>') {
        return 0;
    }
    await page.setViewport({ width: anchoPx, height: 600 });
    await page.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin: 0;">${template}</body></html>`, { waitUntil: 'load' });
    const altoPx = await page.evaluate(() => {
        const wrapper = document.body.firstElementChild as HTMLElement;
        // Lo que está posicionado (la marca de agua de RUP) se dibuja encima del cuerpo a propósito: no cuenta.
        const posicionado = (e: Element) => {
            for (let n: Element = e; n && n !== wrapper; n = n.parentElement) {
                if (['absolute', 'fixed'].includes(getComputedStyle(n).position)) {
                    return true;
                }
            }
            return false;
        };
        const enFlujo = Array.from(wrapper.querySelectorAll('*')).filter(e => !posicionado(e));
        const abajo = Math.max(wrapper.getBoundingClientRect().bottom, ...enFlujo.map(e => e.getBoundingClientRect().bottom));
        return abajo - wrapper.getBoundingClientRect().top;
    });
    return altoPx * 2.54 / 96;
}

async function margenesQueEntran(page: Page, opts: PdfOpts) {
    const margen = opts.margin || {};
    const hoja = ANCHO_HOJA_PX[opts.format || 'A4'] || ANCHO_HOJA_PX.A4;
    const ancho = opts.landscape ? hoja.apaisada : hoja.vertical;
    const header = await medirAltoCm(page, opts.headerTemplate, ancho);
    const footer = await medirAltoCm(page, opts.footerTemplate, ancho);
    const top = header ? Math.max(aCm(margen.top), header + ESPACIO_TEMPLATE_CM) : aCm(margen.top);
    const bottom = footer ? Math.max(aCm(margen.bottom), footer + ESPACIO_TEMPLATE_CM) : aCm(margen.bottom);
    return { ...margen, top: `${top.toFixed(2)}cm`, bottom: `${bottom.toFixed(2)}cm` };
}

export async function htmlToPdfBuffer(html: string, opts: PdfOpts = {}): Promise<Buffer> {
    const timeoutMs = opts.timeoutMs ?? DEFAULT_RENDER_TIMEOUT_MS;

    await acquireSlot();
    let page: Page = null;

    try {
        const browser = await getBrowser();
        page = await browser.newPage();
        page.setDefaultTimeout(timeoutMs);
        page.setDefaultNavigationTimeout(timeoutMs);

        await page.setJavaScriptEnabled(false);
        await page.setRequestInterception(true);
        page.on('request', (request) => {
            const url = request.url();
            if (url === 'about:blank' || url.startsWith('data:')) {
                return request.continue();
            }
            return request.abort();
        });

        // evaluate() mide aunque el JS de la página esté deshabilitado: ningún script del contenido llega a correr.
        const margin = await margenesQueEntran(page, opts);

        await page.setContent(html, { waitUntil: 'load', timeout: timeoutMs });

        const pdfOptions: PDFOptions = {
            format: opts.format || 'A4',
            printBackground: true,
            preferCSSPageSize: true,
            margin,
            displayHeaderFooter: Boolean(opts.headerTemplate || opts.footerTemplate),
            headerTemplate: opts.headerTemplate || '<span></span>',
            footerTemplate: opts.footerTemplate || '<span></span>',
            landscape: opts.landscape || false
        };

        const pdfBytes = await page.pdf(pdfOptions);
        return Buffer.from(pdfBytes);
    } finally {
        if (page) {
            try {
                await page.close();
            } catch {
                // la página pudo haberse cerrado por un error
            }
        }
        releaseSlot();
    }
}
