import { Fixtures } from './tipos';
import { InformePDF } from '../../../modules/descargas/model/informe.class';
import { CredencialProfesional } from '../../../modules/descargas/matriculaciones/credencial-profesional';
import { CredencialProfesionalBody } from '../../../modules/descargas/matriculaciones/credencial-profesional-body';

/* Credencial profesional (GET /descargas/credencialProfesional/:idProfesional/:idFormacionGrado/:qrcode).
   process() busca el profesional en Mongo; acá se usa uno inventado. El QR llega en la url como base64 de un
   data URI (Chromium bloquea cualquier otra url): se genera un SVG con forma de QR, no decodificable. */

function qrFalso(): string {
    const n = 25;
    const celdas: string[] = [];
    const finder = (x: number, y: number) => celdas.push(
        `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/>`
        + `<rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`
    );
    let semilla = 7;
    for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
            semilla = (semilla * 16807) % 2147483647; // Park-Miller: determinístico y sin operadores de bits
            const enFinder = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
            if (!enFinder && Math.floor(semilla / 65536) % 2) {
                celdas.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
            }
        }
    }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges">`
        + `<rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/>${celdas.join('')}</svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

const profesional = {
    nombre: 'ANA LAURA', apellido: 'MARTÍNEZ', sexo: 'femenino', documento: '27654321',
    nacionalidad: { nombre: 'Argentina' },
    fechaNacimiento: '1980-04-02T00:00:00.000Z',
    formacionGrado: [{
        id: 'fg1',
        profesion: { nombre: 'Médica' },
        entidadFormadora: { nombre: 'UNIVERSIDAD NACIONAL DEL COMAHUE - FACULTAD DE CIENCIAS MÉDICAS' },
        fechaEgreso: new Date('2007-12-15'),
        fechaDeInscripcion: new Date('2008-03-10'),
        matriculacion: [
            { matriculaNumero: '4321', inicio: new Date('2008-03-10'), fin: new Date('2013-03-10') },
            { matriculaNumero: '4321', inicio: new Date('2023-03-10'), fin: new Date('2028-03-10') }
        ]
    }]
};

class CredencialProfesionalFixture extends CredencialProfesional {
    constructor() {
        // la ruta recibe el QR como base64 del data URI y el informe lo decodifica con atob()
        super('p1', 'fg1', Buffer.from(qrFalso()).toString('base64'));
    }

    async process() {
        this.body = new CredencialProfesionalBody(profesional, 'fg1', atob((this as any).qrcode));
        await InformePDF.prototype.process.call(this);
    }
}

export const FIXTURES: Fixtures = {
    'credencial-profesional': { crear: () => new CredencialProfesionalFixture(), opciones: { margin: { top: '1.5cm', bottom: '1.5cm' } } }
};
