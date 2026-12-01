import { loadImage } from '../model/informe.class';
import moment = require('moment');
import { HTMLComponent } from '../model/html-component.class';

export class InformeCDAFooter extends HTMLComponent {
    template = `
    <!-- Firmas -->
        <span class="contenedor-firmas"></span>
        <hr>
        <span class="contenedor-zocalo">
            <img class="logo-pdp" src="data:image/png;base64,{{ logos.pdp }}">
            <article class="contenedor-data-pdp">
                <h6>Nota: {{{ notaPie }}} </h6>
            </article>
            <article class="contenedor-data-organizacion">
                <h6>
                    {{{ organizacion.nombre }}}
                </h6>
                <h6>
                    {{ organizacion.direccion }}
                </h6>
            </article>
            <article class="contenedor-data-impresion">
                <h6 class="bolder">Impreso por:</h6>
                <h6>
                    {{usuario.apellido}} {{usuario.nombre}}
                </h6>
                <h6>
                    {{ hora }}hs
                </h6>
            </article>
            <hr>
            <span class="numeracion">
                {{{ numeracionHTML }}}
            </span>
        </span>
    `;

    constructor(public usuario, public organizacion) {
        super();

        this.data = {
            usuario: usuario || {},
            organizacion: {
                nombre: organizacion?.nombre?.replace(' - ', '</br>') || '',
                direccion: this.getDireccion(organizacion)
            },
            hora: moment().format('DD/MM/YYYY HH:mm'),
            logos: {
                pdp: loadImage('templates/rup/informes/img/logo-pdp.png'),
            },
            numeracionHTML: '<small><span class="pageNumber"></span></small> de <small><span class="totalPages"></span></small>',
            notaPie: organizacion?.configuraciones?.notaAlPie || InformeCDAFooter.notaAlPieDefault
        };
    }

    getDireccion(organizacion) {
        const valor = organizacion?.direccion?.valor;
        const localidad = organizacion?.direccion?.ubicacion?.localidad?.nombre;

        if (!valor && !localidad) {
            return '';
        }

        return [valor, localidad].filter(Boolean).join(', ');
    }

    static readonly notaAlPieDefault = `El contenido de este informe ha sido validado digitalmente siguiendo los estándares de
    calidad y seguridad
    requeridos. El ministerio de salud de la provincia de Neuquén es responsable inscripto en el
    Registro
    Nacional de Protección de Datos Personales, según lo requiere la Ley N° 25.326 (art. 3° y 21 inciso
    1).`;
}
