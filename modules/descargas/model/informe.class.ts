import * as fs from 'fs';
import * as path from 'path';
import * as scss from 'sass';
import { HTMLComponent } from './html-component.class';
import { htmlToPdfBuffer } from '../../../utils/pdf/puppeteer';

/* Familia con nombre propio: en los templates de header/footer la genérica `sans-serif` no resuelve.
   Liberation Sans es la que instala la imagen (Dockerfile); Arial/Helvetica cubren el entorno local. */
export const PDF_FONT_FAMILY = '\'Liberation Sans\', Arial, Helvetica, sans-serif'; // comillas simples: va dentro de style="..."

// Lo mismo que hereda el cuerpo de un documento sin estilos: 16px y la fuente de los informes. El margen lateral
// es el del cuerpo del informe: cada hoja de estilos lo declara en --pdf-margen-lateral (1cm si no lo hace).
const TEMPLATE_BASE_STYLE = 'display: block; width: 100%; box-sizing: border-box; padding: 0 var(--pdf-margen-lateral, 1cm);'
    + ` font-family: ${PDF_FONT_FAMILY}; font-size: 16px; -webkit-print-color-adjust: exact; print-color-adjust: exact;`;

/* En los templates, el padding/margen que cada informe le pone a html o body desplaza el contenido pero no lo
   angosta (Chromium mete el template en un contenedor del ancho de la hoja) y lo que sobra se corta a la derecha.
   Se anula ahí y el margen lateral lo pone el contenedor. */
const TEMPLATE_RESET = '<style>html, body { margin: 0 !important; padding: 0 !important; }</style>';

export type InformePdfOptions = {
    format?: 'A4' | 'Letter';
    margin?: {
        top?: string; // tamaño del header
        right?: string;
        bottom?: string; // tamaño del footer
        left?: string;
    };
    landscape?: boolean;
};
export class InformePDF extends HTMLComponent {

    header: HTMLComponent;
    body: HTMLComponent;
    footer: HTMLComponent;
    style: string;
    stylesUrl: string[];


    wrapTemplate(innerHtml: string, css: string, tag: 'header' | 'footer') {
        /*  Puppeteer requiere que header/footer sean “un solo nodo", por eso se envuelve el html y se incluye el css.
            Chromium dibuja estos templates aparte del cuerpo y no les pasa sus estilos: la familia genérica
            sans-serif cae en una serif y el tamaño base es casi 0, así que todo texto sin tamaño propio sale
            invisible. Por eso el contenedor externo fija fuente y tamaño base como los del cuerpo.
            Adentro van <header id="pageHeader"> / <footer id="pageFooter">, los mismos nodos que armaba html-pdf,
            para que los estilos de cada informe que apuntan a header/footer sigan aplicando (por eso la base
            va en el contenedor y no inline en ellos: un estilo inline les ganaría a esas reglas).
        */
        const id = tag === 'header' ? 'pageHeader' : 'pageFooter';
        return `
            <div style="${TEMPLATE_BASE_STYLE}">
                ${css ? `<style>${css}</style>` : ''}
                ${TEMPLATE_RESET}
                <${tag} id="${id}">
                    ${innerHtml || '<span></span>'}
                </${tag}>
            </div>
        `.trim();
    }

    buildBodyHtml(css: string, body: string) {
        return `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    ${css ? `<style>${css}</style>` : ''}
                </head>
                <body>
                    ${body || ''}
                </body>
                </html>
            `.trim();
    }

    async informe(options: InformePdfOptions = null): Promise<Buffer> {
        // asegura que this.data tenga header/footer/body/css
        await this.process();

        const defaults = this.getDefaultOptions();
        const opciones = {
            ...defaults,
            ...(options || {}),
            margin: {
                ...defaults.margin,
                ...((options && options.margin) || {})
            }
        };
        const css = this.data?.css || '';
        this.dumpParaHarness(options);

        const headerTemplate = this.wrapTemplate(this.data?.header, css, 'header');
        const footerTemplate = this.wrapTemplate(this.data?.footer, css, 'footer');
        const bodyHtml = this.buildBodyHtml(css, this.data?.body);

        return htmlToPdfBuffer(bodyHtml, {
            format: (opciones?.format as any) || 'A4',
            margin: opciones.margin,
            landscape: opciones?.landscape || false,
            headerTemplate,
            footerTemplate,
            printBackground: true,
            preferCSSPageSize: true,
            timeoutMs: 180000
        });
    }

    /* Solo desarrollo: con PDF_DUMP_DIR, guarda el html/css ya renderizado de cada informe para que
       scripts/pdf-harness lo vuelva a dibujar sin base de datos. Los datos son reales: no usar en producción. */
    private dumpParaHarness(options: InformePdfOptions) {
        const dir = process.env.PDF_DUMP_DIR;
        if (!dir) {
            return;
        }
        try {
            fs.mkdirSync(dir, { recursive: true });
            const archivo = path.join(dir, `${this.constructor.name}-${Date.now()}.json`);
            fs.writeFileSync(archivo, JSON.stringify({ data: this.data, options }));
        } catch {
            // un dump fallido no puede romper la descarga
        }
    }

    public async process() {
        const data: any = {};
        if (this.header) {
            data.header = await this.header.render();
        }
        if (this.footer) {
            data.footer = await this.footer.render();
        }
        data.body = await this.body.render();

        if (this.style) {
            data.css = this.style;
        } else if (this.stylesUrl?.length > 0) {
            data.css = this.renderSCSS();
        }
        this.data = data;
    }

    private renderSCSS() {
        const styles = this.stylesUrl.map((file) => {
            return scss.compile(file).css;
        });

        return styles.join('\n');
    }

    private getDefaultOptions() {
        const defaultOptions: InformePdfOptions = {
            format: 'A4',
            margin: {
                // por defecto 0, unidades: mm, cm, in, px
                top: '6cm',
                right: '0cm',
                bottom: '3.5cm',
                left: '0cm'
            }
        };

        return defaultOptions;
    }
}

export function getAssetsURL(filename) {
    return path.join(process.cwd(), filename);
}

export function loadImage(filename) {
    const realPath = path.join(process.cwd(), filename);
    const image = fs.readFileSync(realPath);
    return image.toString('base64');
}
