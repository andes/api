import { Auth } from '../../../auth/auth.class';
import { Types } from 'mongoose';
import { Organizacion } from '../../../core/tm/schemas/organizacion';
import { Estados } from './estados.schema';

export async function actualizarCapacidad(req, res, eliminar: boolean) {
    if (!Auth.check(req, 'internacion:panel')) {
        return res.sendStatus(403);
    }
    const organizacion = Auth.getOrganization(req);
    if (!organizacion) {
        return res.sendStatus(403);
    }
    const { id, conceptId } = req.params;
    const capacidad = req.body?.capacidad;
    if (!Types.ObjectId.isValid(id) || (!eliminar && (!Number.isSafeInteger(capacidad) || capacidad <= 0))) {
        return res.status(400).json({ message: 'La unidad y la capacidad deben ser válidas; la capacidad debe ser un entero mayor a cero' });
    }
    const estado = await Estados.findOne({ _id: id, organizacion, ambito: 'internacion', capa: 'medica' });
    if (!estado) {
        return res.sendStatus(404);
    }
    const efector = await Organizacion.findOne({
        _id: organizacion,
        'unidadesOrganizativas.conceptId': conceptId
    }, { _id: 1 });
    if (!efector) {
        return res.status(400).json({ message: 'La unidad organizativa no pertenece al efector' });
    }
    estado.capacidadOcupacion = (estado.capacidadOcupacion || []).filter(item => item.conceptId !== conceptId);
    if (!eliminar) {
        estado.capacidadOcupacion.push({ conceptId, capacidad });
    }
    // Control de versión para no perder cambios simultáneos en otras unidades.
    estado.increment();
    (estado as any).audit(req);
    try {
        await estado.save();
    } catch (error) {
        if (error.name === 'VersionError') {
            return res.status(409).json({ message: 'La configuración cambió. Vuelva a abrir el panel e intente nuevamente' });
        }
        throw error;
    }
    return res.json(estado);
}
