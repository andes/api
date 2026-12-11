import { InformePDF, PDF_FONT_FAMILY } from './informe.class';
import { HTMLComponent } from './html-component.class';
import { htmlToPdfBuffer } from '../../../utils/pdf/puppeteer';

jest.mock('../../../utils/pdf/puppeteer', () => ({
    htmlToPdfBuffer: jest.fn().mockResolvedValue(Buffer.from('pdf'))
}));

class Bloque extends HTMLComponent {
    constructor(public template: string) {
        super();
    }
}

class InformePrueba extends InformePDF {
    style = '.dato { color: red; }';

    constructor(header: string, footer: string) {
        super();
        this.header = header ? new Bloque(header) : null;
        this.footer = footer ? new Bloque(footer) : null;
        this.body = new Bloque('<main><p>cuerpo</p></main>');
    }
}

function opcionesEnviadas() {
    const llamadas = (htmlToPdfBuffer as jest.Mock).mock.calls;
    return llamadas[llamadas.length - 1][1];
}

describe('InformePDF', () => {
    beforeEach(() => (htmlToPdfBuffer as jest.Mock).mockClear());

    describe('wrapTemplate', () => {
        const informe = new InformePrueba(null, null);

        it('envuelve el header en un único nodo con <header id="pageHeader"> adentro', () => {
            const html = informe.wrapTemplate('<h6>Paciente</h6>', '', 'header');
            expect(html.startsWith('<div')).toBe(true);
            expect(html.endsWith('</div>')).toBe(true);
            expect(html).toContain('<header id="pageHeader">');
            expect(html).toContain('<h6>Paciente</h6>');
        });

        it('envuelve el footer con <footer id="pageFooter">, para que apliquen las reglas `footer` de cada informe', () => {
            const html = informe.wrapTemplate('<span>1 de 1</span>', '', 'footer');
            expect(html).toContain('<footer id="pageFooter">');
            expect(html).toContain('</footer>');
        });

        // Chromium no pasa los estilos del cuerpo al header/footer: sin esto el texto sin tamaño propio mide ~0 pt
        // y la familia genérica cae en otra fuente.
        it('fija fuente con nombre propio y tamaño base en el contenedor, no en header/footer', () => {
            const html = informe.wrapTemplate('<b>x</b>', '', 'header');
            const contenedor = html.match(/^<div style="([^"]*)">/);
            expect(contenedor).not.toBeNull();
            expect(contenedor[1]).toContain(`font-family: ${PDF_FONT_FAMILY}`);
            expect(contenedor[1]).toContain('font-size: 16px');
            expect(html).not.toMatch(/<header[^>]*style=/);
        });

        it('la familia no usa comillas dobles: cortarían el atributo style del contenedor', () => {
            expect(PDF_FONT_FAMILY).not.toContain('"');
            expect(PDF_FONT_FAMILY).toContain('Liberation Sans');
        });

        // Un padding en html/body del informe corre el contenido del template sin angostarlo y lo corta a la derecha.
        it('anula padding y margen de html/body dentro del template y pone el margen lateral en el contenedor', () => {
            const html = informe.wrapTemplate('<b>x</b>', 'body { padding: 0 1cm; }', 'header');
            const css = html.indexOf('body { padding: 0 1cm; }');
            const reset = html.indexOf('html, body { margin: 0 !important; padding: 0 !important; }');
            expect(reset).toBeGreaterThan(css);
            expect(html.match(/^<div style="([^"]*)">/)[1]).toContain('padding: 0 var(--pdf-margen-lateral, 1cm)');
        });

        it('incluye el css del informe dentro del template', () => {
            const html = informe.wrapTemplate('<b>x</b>', '.dato { color: red; }', 'footer');
            expect(html).toContain('<style>.dato { color: red; }</style>');
        });

        it('sin contenido deja un nodo vacío válido', () => {
            expect(informe.wrapTemplate('', '', 'header')).toContain('<span></span>');
        });
    });

    describe('informe()', () => {
        it('manda header y footer envueltos y el css en el cuerpo', async () => {
            await new InformePrueba('<h6>Paciente</h6>', '<span>pie</span>').informe();

            const [cuerpo] = (htmlToPdfBuffer as jest.Mock).mock.calls[0];
            const opciones = opcionesEnviadas();
            expect(cuerpo).toContain('<main><p>cuerpo</p></main>');
            expect(cuerpo).toContain('.dato { color: red; }');
            expect(opciones.headerTemplate).toContain('<header id="pageHeader">');
            expect(opciones.headerTemplate).toContain('<h6>Paciente</h6>');
            expect(opciones.footerTemplate).toContain('<footer id="pageFooter">');
        });

        it('combina los márgenes pedidos con los de por defecto', async () => {
            await new InformePrueba(null, null).informe({ margin: { top: '4.3cm', bottom: '1.5cm' }, landscape: true });

            const opciones = opcionesEnviadas();
            expect(opciones.margin).toEqual({ top: '4.3cm', right: '0cm', bottom: '1.5cm', left: '0cm' });
            expect(opciones.landscape).toBe(true);
        });

        it('sin opciones usa A4 y los márgenes por defecto', async () => {
            await new InformePrueba(null, null).informe();

            const opciones = opcionesEnviadas();
            expect(opciones.format).toBe('A4');
            expect(opciones.margin).toEqual({ top: '6cm', right: '0cm', bottom: '3.5cm', left: '0cm' });
        });
    });
});
