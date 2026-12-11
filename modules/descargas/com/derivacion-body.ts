import * as moment from 'moment';
import { Organizacion } from '../../../core/tm/schemas/organizacion';
import { Derivaciones } from '../../../modules/centroOperativoMedico/schemas/derivaciones.schema';
import { HTMLComponent } from '../model/html-component.class';
import { DerivacionFirma } from './derivacion-firma';

export class DerivacionBody extends HTMLComponent {
    template = `
        <main>
        <section class="bordered-section">
            <div class="row">
                <div class="col">
                    <span class="titulo-seccion">DATOS DE PACIENTE</span>
                </div>
            </div>
            <br>
            <div class="row">
                <div class="col">
                    <span>NOMBRE Y APELLIDO:
                        {{ nombre }} {{ apellido }}</span>
                </div>
            </div>
            <div class="row">
                <div class="col">
                    <span>DOCUMENTO:
                        {{ dni }}</span>
                </div>
            </div>
            <div class="row">
                <div class="col">
                    <span>FECHA DE NACIMIENTO:
                        {{ fechaNacimiento }}</span>
                </div>
            </div>
            <div class="row">
                <div class="col">
                    <span>SEXO:
                        {{ sexo }}</span>
                </div>
            </div>
            {{#if obraSocial }}
            <div class="row">
                <div class="col">
                    <span>OBRA SOCIAL: {{ obraSocial.financiador }}</span>
                </div>
            </div>
            {{/if}}
            <br><br>
            <div class="row">
                <div class="col">
                    <span class="titulo-seccion">DATOS DE DERIVACIÓN</span>
                </div>
            </div>
            <br>
            <div class="row">
                <div class="col">
                    <span>ORIGEN:
                        {{ organizacionOrigen }}</span>
                </div>
            </div>
            <div class="row">
                <div class="col">
                    <span>DESTINO:
                        {{ organizacionDestino }}</span>
                </div>
            </div>
            {{#if unidadDestino }}
            <div class="row">
                <div class="col">
                    <span>UNIDAD DESTINO: {{ unidadDestino }}</span>
                </div>
            </div>
            {{/if}}
            <div class="row">
                <div class="col">
                    <span>FECHA Y HORA DE DERIVACIÓN: {{ fecha }} hs</span>
                </div>
            </div>
            {{#if motivo}}
                <div class="row" >
                    <div class="col">
                        <span>Motivo:
                            {{ motivo }}</span>
                    </div>
                </div>
            {{/if}}
            {{#if diagnosticoActual}}
                <div class="row" >
                    <div class="col">
                        <span>Diagnóstico Actual:
                            {{ diagnosticoActual }}</span>
                    </div>
                </div>
            {{/if}}
            {{#if estadoClinico}}
                <div class="row" >
                    <div class="col">
                        <span>Estado Clínico:
                            {{ estadoClinico }}</span>
                    </div>
                </div>
            {{/if}}
            {{#if condicion}}
                <div class="row" >
                    <div class="col">
                        <span>Condición:
                            {{ condicion }}</span>
                    </div>
                </div>
            {{/if}}
            {{#if necesidad}}
                <div class="row" >
                    <div class="col">
                        <span>Necesidad:
                            {{ necesidad }}</span>
                    </div>
                </div>
            {{/if}}
            {{#if tipoTraslado}}
                <div class="row" >
                    <div class="col">
                        <span>TIPO TRASLADO:
                            {{ tipoTraslado.nombre }}</span>
                    </div>
                </div>
                <div class="row" >
                    <div class="col">
                        <span>FECHA y HORA DE TRASLADO:
                            {{ fechaTraslado }}</span>
                    </div>
                </div>
            {{/if}}
            {{#if organizacionTraslado}}
                <div class="row" >
                    <div class="col">
                        <span>TRASLADO A CARGO DE:
                            {{ organizacionTraslado.nombre }}</span>
                    </div>
                </div>
            {{/if}}

            {{#if finalizada }}
            <div class="row">
                <div class="col">
                    <span>FINALIZADA EL: {{ fechaFinalizacion }} hs</span>
                </div>
            </div>
            <div class="row">
            <div class="col">
                <span>PROFESIONAL QUE FINALIZA: {{ profesionalFinalizacion.nombreCompleto }}</span>
            </div>
            </div>
            {{/if}}
            {{#if datosSolicitud}}
            <br><br>
            <div class="row">
                <div class="col">
                    <span class="titulo-seccion">DATOS DE SOLICITUD</span>
                </div>
            </div>
            <br>
            <div class="row">
                <div class="col">
                    <span>FECHA y HORA:
                        {{ datosSolicitud.fecha }} hs</span>
                </div>
            </div>
            <div class="row">
                <div class="col">
                    <span>ORGANIZACION:
                        {{ datosSolicitud.organizacion }}</span>
                </div>
            </div>
            <div class="row">
                <div class="col">
                    <span>USUARIO:
                        {{ datosSolicitud.usuario }}</span>
                </div>
            </div>
            {{#if datosSolicitud.detalle}}
                <div class="row">
                    <div class="col">
                        <span>DETALLE: {{ datosSolicitud.detalle }}</span>
                    </div>
                </div>
            {{/if}}
            {{/if}}
            {{#if dispositivoOxigeno}}
            <br><br>
            <div class="row">
                <div class="col">
                    <span class="titulo-seccion">REQUIRIÓ DISPOSITIVO DE OXIGENO</span>
                </div>
            </div>
            <div class="row" >
               <div class="col">
                  <span>FECHA y HORA: {{ fechaDispositivo }}</span>
                    </div>
                </div>
            <div class="row" >
               <div class="col">
                  <span>{{ dispositivoOxigeno }}</span>
                    </div>
                </div>
            {{/if}}

            {{#if historial}}
            <br><br>
            <div class="row">
                <div class="col">
                    <span class="titulo-seccion">HISTORIAL DE DERIVACIÓN</span>
                </div>
            </div>
            <br>
            {{#each historial}}
            <div class="row item-historial">
                <div class="col">
                   <b> <span> • </span>
                    <span>FECHA: {{ fechaCreacion }} hs</span> </b><br>
                    {{#if estado}}
                    <span>Pasa a <b>{{ estado }}</b> por {{ createdBy.nombreCompleto }}{{#if createdBy.organizacion.nombre}} de {{ createdBy.organizacion.nombre }}{{/if}}</span><br>
                    {{else}}
                    <span>Actualizado por {{ createdBy.nombreCompleto }}{{#if createdBy.organizacion.nombre}} de {{ createdBy.organizacion.nombre }}{{/if}}</span><br>
                    {{/if}}
                    {{#if observacion}}
                    <span>Observaciones: {{ observacion }}</span><br>
                    {{/if}}
                    {{#if dispositivo}}
                    <span>Dispositivo de soporte de oxígeno: {{ dispositivo.nombre }}: {{ dispositivo.descripcion }}</span><br>
                    {{/if}}
                    {{#if prioridad}}
                    {{#if reporteCOM}}
                    <span>Nueva prioridad: {{ prioridad }}</span><br>
                    {{/if}}
                    {{/if}}
                    {{#if organizacionDestino}}
                    <span>Destino: {{ organizacionDestino.nombre }}</span><br>
                    {{/if}}
                    {{#if unidadDestino}}
                    <span>Unidad Destino: {{ unidadDestino.term }}</span><br>
                    {{/if}}
                </div>
            </div>
            {{/each}}
            {{/if}}

            {{#if firmaHTML}}
                {{{ firmaHTML }}}
            {{/if}}
        </section>
    </main>

    `;

    constructor(public _data) {
        super();
    }

    public async process() {
        const derivacion: any = await this.buscarDerivacion();

        let finalizada = false;
        let elementoHistorial: any;
        let fechaFinalizacion = moment().toDate();
        let profesional: any;
        if (derivacion.estado === 'finalizada') {
            finalizada = true;
            elementoHistorial = derivacion.historial.find(elemento => elemento.estado === 'finalizada');
            fechaFinalizacion = elementoHistorial.createdAt;
            profesional = elementoHistorial.createdBy;
        }
        const firmaHTML = await this.getFirmaHTML(derivacion);
        const datosSolicitud = derivacion ? await this.getDatosSolicitud(derivacion) : null;
        const fecha = derivacion.historial?.length ? moment(derivacion.historial[0].createdAt).format('DD/MM/YYYY HH:mm') : null;
        const organizacion = this._data.historial && this._data.organizacionId ? await this.buscarOrganizacion() : null;
        const historial = this._data.historial ? await this.getHistorialDerivacion(organizacion, derivacion) : null;
        this.data = {
            nombre: derivacion.paciente.nombre,
            apellido: derivacion.paciente.apellido,
            dni: derivacion.paciente.documento,
            fechaNacimiento: moment(derivacion.paciente.fechaNacimiento).format('DD/MM/YYYY'),
            sexo: derivacion.paciente.sexo,
            obraSocial: derivacion.paciente.obraSocial,
            organizacionOrigen: derivacion.organizacionOrigen.nombre,
            fechaCreacion: derivacion.createdAt,
            creadaPor: derivacion.createdBy.nombreCompleto,
            organizacionDestino: derivacion.organizacionDestino?.nombre,
            motivo: derivacion.motivoDerivacion,
            diagnosticoActual: derivacion.diagnosticoActual,
            estadoClinico: derivacion.estadoClinico,
            condicion: derivacion.condicion,
            necesidad: derivacion.necesidad,
            dispositivoOxigeno: derivacion.dispositivo ? `${derivacion.dispositivo.nombre}, ${derivacion.dispositivo.descripcion}` : null,
            fechaDispositivo: derivacion.dispositivo ? moment(derivacion.dispositivo.createdAt).format('DD/MM/YYYY HH:mm') : null,
            fecha,
            finalizada,
            fechaFinalizacion: moment(fechaFinalizacion).format('DD/MM/YYYY HH:mm'),
            profesionalFinalizacion: profesional,
            tipoTraslado: derivacion.tipoTraslado,
            fechaTraslado: derivacion.tipoTraslado ? moment(derivacion.fechaTraslado).format('DD/MM/YYYY HH:mm') : null,
            organizacionTraslado: derivacion.organizacionTraslado,
            datosSolicitud,
            firmaHTML,
            historial,
            reporteCOM: organizacion ? Boolean(organizacion.esCOM) : true
        };
    }

    // Consultas a Mongo aisladas para que scripts/pdf-harness pueda reemplazarlas.
    protected async buscarDerivacion(): Promise<any> {
        return Derivaciones.findById(this._data.derivacionId);
    }

    protected async buscarOrganizacion(): Promise<any> {
        return Organizacion.findById(this._data.organizacionId);
    }

    async getFirmaHTML(derivacion) {
        if (derivacion.estado === 'finalizada') {
            const firmaHTMLComponent = this.crearFirma(derivacion);
            await firmaHTMLComponent.process();
            return firmaHTMLComponent.render();
        } else {
            return null;
        }
    }

    protected crearFirma(derivacion) {
        return new DerivacionFirma(derivacion);
    }

    async getHistorialDerivacion(organizacion, derivacion) {
        const copyHistorial = (derivacion.historial || []).filter(h => !h.eliminado);
        const esCOM = organizacion ? Boolean(organizacion.esCOM) : true;
        const historial = copyHistorial.map(h => {
            const item = h.toObject ? h.toObject() : { ...h };
            item.fechaCreacion = item.createdAt ? moment(item.createdAt).locale('es').format('DD/MM/YYYY [a las] HH:mm') : '';
            item.reporteCOM = esCOM;
            item.esActualizacion = !item?.estado;
            return item;
        });
        return historial.reverse();
    }

    async getDatosSolicitud(derivacion) {
        const estadoSolicitud = derivacion.historial?.[0];
        if (!estadoSolicitud) {
            return null;
        }
        const datosSolicitud = {
            fecha: estadoSolicitud.createdAt ? moment(estadoSolicitud.createdAt).format('DD/MM/YYYY HH:mm') : '',
            organizacion: estadoSolicitud.createdBy?.organizacion?.nombre,
            usuario: estadoSolicitud.createdBy?.nombreCompleto,
            detalle: derivacion.detalle
        };

        return datosSolicitud;
    }
}
