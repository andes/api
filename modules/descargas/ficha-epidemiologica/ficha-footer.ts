import { HTMLComponent } from '../model/html-component.class';
import * as moment from 'moment';

export class FichaEpidemiologicaFooter extends HTMLComponent {
    template = `
    <hr>
    <div class="foot">
        <p><b>Fecha y hora de impresión: </b>{{fecha}}</p>
        <p><b>Impreso por: </b>{{usuario}}</p>
    </div>
    `;

    constructor(public usuario) {
        super();
        this.data = {
            fecha: moment().format('DD/MM/YYYY HH:mm:ss'),
            usuario
        };
    }

}
