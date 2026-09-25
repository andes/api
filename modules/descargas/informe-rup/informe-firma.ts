import { HTMLComponent } from '../model/html-component.class';
import { makeFsFirma } from '../../../core/tm/schemas/firmaProf';
import { findOneGridFS, streamToBase64 } from '../../../core/tm/controller/file-storage';
import { searchMatriculas } from '../../../core/tm/controller/profesional';
import { Profesional } from '../../../core/tm/schemas/profesional';

export class InformeRupFirma extends HTMLComponent {
    template = `
        <section id="last">
            <!-- Firmas -->
            <span class="contenedor-firmas">
                <div class="contenedor-bloque-texto">
                    {{#if firma}}
                    <p style="font-weight: bold;font-style: italic;">Este documento ha sido firmado electronicamente por: </p>
                        <img src="data:image/png;base64,{{{firma}}}">
                    {{/if}}
                    {{#if matriculas}}
                        <hr class="lg">
                        <h6 class="bolder">
                            {{ detalle }} <br>
                            {{ detalle2 }} <br>
                            {{{ matriculas }}}
                        </h6>
                    {{/if}}
                </div>
            </span>
        </section>
    `;

    constructor(public profesional, public organizacion) {
        super();
    }

    async process() {
        this.profesional = (this.profesional?._id || this.profesional?.id)
            ? await Profesional.findOne({ _id: this.profesional._id || this.profesional.id })
            : (this.profesional?.documento ? await Profesional.findOne({ documento: this.profesional.documento }) : null);
        let firma;
        let matriculas;
        let detalle;

        if (this.profesional) {
            firma = await this.getFirma(this.profesional);

            matriculas = await this.getMatriculas();

            detalle = (this.profesional.apellido || '') + (this.profesional.nombre ? ', ' + this.profesional.nombre : '');
        }
        const detalle2 = this.organizacion?.nombre ? (this.organizacion.nombre.indexOf('-') !== -1 ? this.organizacion.nombre.substring(0, this.organizacion.nombre.indexOf('-')) : this.organizacion.nombre) : '';

        this.data = {
            firma,
            detalle,
            detalle2,
            matriculas
        };
    }

    private async getFirma(profesional) {
        const FirmaSchema = makeFsFirma();
        const idProfesional = String(profesional.id);

        const file = await findOneGridFS(FirmaSchema, { 'metadata.idProfesional': idProfesional });

        if (file?._id) {
            const stream = FirmaSchema.openDownloadStream(file._id);
            const base64 = await streamToBase64(stream);
            return base64;
        }

        return null;
    }

    private async getMatriculas() {

        const infoMatriculas = await searchMatriculas(this.profesional.id);

        if (!infoMatriculas) {
            return null;
        }
        const grado = infoMatriculas.formacionGrado.map(e => `${e.nombre} MP ${e.numero}`);
        const posgrado = infoMatriculas.formacionPosgrado.map(e => `${e.nombre} ME ${e.numero}`);
        const result = [...grado, ...posgrado].join('<br>');
        return result;
    }
}
