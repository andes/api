import { HTMLComponent } from '../model/html-component.class';
import * as moment from 'moment';
import { loadImage } from '../model/informe.class';
import * as configPrivate from '../../../config.private';

export class InformeRupHeader extends HTMLComponent {
    template = `
            <!-- Cabezal logos institucionales -->
            <section class="contenedor-logos">
                <span class="contenedor-logo-efector">
                    {{#if logos.organizacion}}
                        <img class="logo-efector" src="data:image/png;base64,{{ logos.organizacion }}">
                    {{else}}
                        <b class="no-logo-efector">
                            <br>
                            {{{ organizacion.nombre }}}
                        </b>
                    {{/if}}
                </span>
                <span class="contenedor-logos-secundarios">
                    <img class="logo-adicional" src="data:image/png;base64,{{ logos.adicional }}">
                    <img class="logo-andes" src="data:image/png;base64,{{ logos.andes  }}">
                </span>
            </section>
            <hr>
            <section class="contenedor-data-origen">
                <!-- Datos paciente -->
                <span class="contenedor-principal-data">
                    <div class="contenedor-secundario">
                        <h6 class="volanta">Datos del paciente</h6>
                        <h4 class="bolder">
                            {{ paciente.apellido }},  
                                {{#if paciente.alias}} 
                                    {{paciente.alias}}
                                {{else}}
                                     {{paciente.nombre}}
                                {{/if}}
                        </h4>
                        <h4 class="bolder">
                            {{ paciente.genero }} |
                            {{#if paciente.edad }}
                                {{ paciente.edad }} años |
                            {{/if}}
                            {{ paciente.documento }}
                        </h4>
                    </div>
                    <div class="contenedor-secundario">
                        <div class="contenedor-bloque-texto">
                            <h6>
                                <b>Obra Social: </b>

                                {{#if paciente.obraSocial}}
                                    {{paciente.obraSocial}}
                                {{else}}
                                    sin obra social
                                {{/if}}
                            </h6>
                            <h6>
                                <b>Nro. Afiliado: </b>
                                {{#if paciente.numeroAfiliado}}
                                    {{ paciente.numeroAfiliado }}
                                {{else}}
                                    Sin datos
                                {{/if}}
                            </h6>
                        </div>
                    </div>
                    <div class="contenedor-secundario">
                        <div class="contenedor-bloque-texto">
                            <h6 class="bolder">
                                Fecha de Nac.
                            </h6>
                            <h6>
                                {{ paciente.fechaNacimiento }}
                            </h6>
                        </div>
                        <div class="contenedor-bloque-texto" style="margin-left: 1cm;">
                            <h6 class="bolder">
                                Nro. de carpeta
                            </h6>
                            <h6>
                                {{#if paciente.numeroCarpeta }}
                                    {{ paciente.numeroCarpeta }}
                                {{else}}
                                    sin número de carpeta
                                {{/if}}
                            </h6>
                        </div>
                    </div>
                    {{#if ubicacion}}
                        <div class="contenedor-secundario">
                            <div class="contenedor-bloque-texto">
                                <h6 class="bolder">
                                    Internación
                                </h6>
                                {{{ubicacion}}}
                            </div>
                        </div>
                    {{/if}}
                </span>

                <!-- Datos origen solicitud -->
                <span class="contenedor-principal-data">
                    {{#if origenTop}}
                        <div class="contenedor-secundario">
                            <h6 class="volanta">DATOS DE ORIGEN DE SOLICITUD</h6>
                                <h4>
                                    {{{ origen.efectorOrigen }}}
                                </h4>
                        </div>

                        <div class="contenedor-secundario">
                            <div class="contenedor-bloque-texto">
                                <h6 class="bolder">Profesional</h6>
                                <h6>
                                    {{ origen.profesionalOrigenApellido }}, {{ origen.profesionalOrigenNombre }}
                                </h6>
                            </div>
                        </div>
                        <div class="contenedor-bloque-texto">
                            <h6 class="bolder">
                                Fecha Solicitud
                            </h6>
                            <h6>
                                {{ origen.fechaSolicitud }}hs
                            </h6>
                        </div>
                    {{else}}
                        <div class="contenedor-secundario">
                            <h6 class="volanta">Datos de la prestación</h6>
                            <h4 class="bolder">
                                {{{ organizacion.nombre }}}
                            </h4>
                            <h5>
                                {{ organizacion.direccion }}
                            </h5>
                        </div>

                        <div class="contenedor-secundario">
                            <div class="contenedor-bloque-texto">
                                <h6 class="bolder">Profesional</h6>
                                <h6>
                                    {{ profesional.apellido }}, {{ profesional.nombre }}
                                </h6>
                            </div>
                        </div>
                    {{/if}}
                </span>
                
            </section>
            
            {{#unless consultaValidada }}
                <h1 class="marca-de-agua">
                    Prestación no validada por profesional
                </h1>
            {{/unless}}
            
            <hr>
    `;

    constructor(public prestacion, public paciente, public organizacion, public cama, public movimientos = []) {
        super();


        const fechaNacimiento = paciente?.fechaNacimiento ? moment(paciente.fechaNacimiento).format('DD/MM/YYYY') : 's/d';
        const fechaPrestacion = prestacion.ejecucion?.fecha ? moment(prestacion.ejecucion.fecha) : null;
        const edad = paciente?.fechaNacimiento && fechaPrestacion ? fechaPrestacion.diff(moment(paciente.fechaNacimiento), 'years') : null;
        const organizacionId = prestacion.ejecucion?.organizacion?.id ? String(prestacion.ejecucion.organizacion.id) : null;
        const origenTop = (prestacion.inicio === 'top');
        const solicitudOrigen = prestacion.solicitud || {};
        const fechaSolicitud = prestacion.solicitud?.fecha;

        // [TODO] metodo getCarpeta en paciente
        const numeroCarpeta = paciente?.carpetaEfectores?.find(x => x.organizacion && String(x.organizacion._id) === organizacionId);
        const consultaValidada = prestacion.estados?.length ? (prestacion.estados[prestacion.estados.length - 1].tipo === 'validada') : false;
        const provincia = configPrivate.provincia || 'neuquen';
        const obraSocial = prestacion.paciente?.obraSocial
            ? prestacion.paciente.obraSocial.financiador?.length > 80
                ? prestacion.paciente.obraSocial.financiador.substring(0, 80) + '...'
                : prestacion.paciente.obraSocial.financiador
            : false;
        this.data = {
            paciente: {
                nombre: paciente?.nombre,
                apellido: paciente?.apellido,
                alias: paciente?.alias || undefined,
                genero: paciente?.genero,
                fechaNacimiento,
                documento: paciente?.documento,
                numeroIdentificacion: paciente?.numeroIdentificacion || undefined,
                edad,
                numeroCarpeta: numeroCarpeta?.nroCarpeta,
                obraSocial,
                numeroAfiliado: prestacion.paciente?.obraSocial?.numeroAfiliado || undefined
            },
            organizacion: {
                nombre: organizacion?.nombre ? organizacion.nombre.replace('-', '</br>') : '',
                direccion: organizacion?.direccion ? (organizacion.direccion.valor || '') + (organizacion.direccion.ubicacion?.localidad?.nombre ? ', ' + organizacion.direccion.ubicacion.localidad.nombre : '') : ''
            },
            origen: {
                efectorOrigen: solicitudOrigen.organizacionOrigen?.nombre ? solicitudOrigen.organizacionOrigen.nombre.replace('-', '</br>') : '',
                profesionalOrigenNombre: solicitudOrigen.profesionalOrigen?.nombre,
                profesionalOrigenApellido: solicitudOrigen.profesionalOrigen?.apellido,
                fechaSolicitud: fechaSolicitud ? moment(fechaSolicitud).format('DD/MM/YYYY HH:mm') : ''
            }
            ,
            profesional: {
                nombre: prestacion.solicitud?.profesional?.nombre,
                apellido: prestacion.solicitud?.profesional?.apellido
            },
            consultaValidada,
            logos: {
                adicional: loadImage(`templates/rup/informes/img/logo-adicional-${provincia}.png`),
                andes: loadImage('templates/rup/informes/img/logo-andes-h.png'),
                organizacion: organizacion ? this.getLogoOrganizacion(organizacion) : ''
            },
            ubicacion: this.ubicacionName(),
            origenTop
        };

    }

    getLogoOrganizacion(organizacion) {
        try {
            const nombreLogo = organizacion.nombre.toLocaleLowerCase().replace(/-|\./g, '').replace(/ {2,}| /g, '-');
            const realPath = `templates/rup/informes/img/efectores/${nombreLogo}.png`;
            return loadImage(realPath);
        } catch {
            return null;
        }
    }

    ubicacionName() {
        if (this.movimientos?.length > 0) {
            // Ordenamos por fecha ascendente para mostrar Ingreso -> Movimientos -> Egreso
            const sortedMovs = [...this.movimientos].sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
            return sortedMovs.map(mov => {
                const fecha = moment(mov.fecha).format('DD/MM/YYYY HH:mm');
                let label = '';
                if (mov.extras?.ingreso) {
                    label = 'INGRESO: ';
                } else if (mov.extras?.egreso) {
                    label = 'EGRESO: ';
                } else {
                    label = 'MOVIMIENTO: ';
                }
                const bedName = mov.nombre || '';
                const sector = mov.sectorName ? ` (${mov.sectorName})` : '';
                return `${label}${bedName}${sector} - ${fecha}`;
            }).join('<br>');
        }

        if (this.cama) {
            const fecha = moment(this.prestacion.ejecucion.fecha).format('DD/MM/YYYY HH:mm');
            let name = `${this.cama.nombre}, ${this.cama.sectorName}<br>${fecha}`;
            if (this.cama.unidadOrganizativa) {
                const unit = typeof this.cama.unidadOrganizativa === 'object' ? (this.cama.unidadOrganizativa.term || this.cama.unidadOrganizativa.nombre) : this.cama.unidadOrganizativa;
                name += `<br>(${unit})`;
            }
            return name;
        }
        return null;
    }
}
