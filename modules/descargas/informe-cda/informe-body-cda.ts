import moment = require('moment');
import { HTMLComponent } from '../model/html-component.class';
export class InformeCDABody extends HTMLComponent {
    template = `
    <main>
            <section class="contenedor-informe">
                <article class="cabezal-conceptos horizontal">
                    <div class="contenedor-bloque-texto w-3/4" >
                        <div class="tipo-prestacion">
                            {{ titulo }}
                        </div>
                    </div>

                    <div class="contenedor-bloque-texto">
                        <h6 class="bolder">
                            Fecha Consulta
                        </h6>
                        <h6>
                            {{ fechaEjecucion }}hs
                        </h6>
                    </div>
                </article>
                <hr>
                <div class="contenido-cda">
                    <p><b>Codificación:</b> {{{codificacion.codigo}}} - {{{codificacion.nombre}}}</p>
                    <p><b>Registros de la consulta:</b></p>
                    {{#if codificacion.registros}}
                        {{#each codificacion.registros}}
                            <p>{{{this}}}</p>
                        {{/each}}
                    {{else}}
                        <p>Sin registros</p>
                    {{/if}}
                </div>
            </section>
        </main>
    `;

    constructor(public datos, public organizacion, public paciente, public codificacion) {
        super();
        const fechaEjecucion = this.datos.fecha;
        const section = codificacion || {};
        const code = section.code?.$ || {};
        const registros = typeof section.text === 'string' ? section.text.split(';') : null;

        this.data = {
            titulo: this.datos.prestacion?.snomed?.term || '',
            fechaEjecucion: fechaEjecucion && moment(fechaEjecucion).format('DD/MM/YYYY HH:mm'),
            codificacion: {
                codigo: code.code || '',
                nombre: code.displayName || '',
                registros
            }
        };
    }
}
