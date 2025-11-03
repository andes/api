import * as express from 'express';
import * as InternacionController from './internacion.controller';
import { Auth } from '../../../auth/auth.class';
import { Request, Response } from '@andes/api-tool';

const router = express.Router();

const capaMiddleware = (req: Request, res: Response, next: express.NextFunction) => {
    if (req.query?.capa && req.query.capa !== 'estadistica') {
        req.query.capa = 'medica';
    }
    if (req.params?.capa && req.params.capa as any !== 'estadistica') {
        req.params.capa = 'medica';
    }
    if (req.body?.capa && req.body.capa !== 'estadistica') {
        req.body.capa = 'medica';
    }
    next();
};

router.get('/prestaciones', async (req, res, next) => {
    const organizacionId = Auth.getOrganization(req);

    const prestacionesInternacion = await InternacionController.obtenerPrestaciones(organizacionId, req.query);
    return res.json(prestacionesInternacion);
});
// Nuevo get para informe estadistica
router.get('/informe-estadistica', async (req: Request, res: Response, next) => {
    try {
        const organizacionId = Auth.getOrganization(req);
        const informes = await InternacionController.obtenerInformeEstadistica(organizacionId, req.query);
        return res.json(informes);
    } catch (err) {
        return next(err);
    }
});

router.get('/:capa/:idInternacion/historial', capaMiddleware, async (req: Request, res: Response, next) => {
    const organizacionId = (req.query.organizacionID as any) ? req.query.organizacionID as any : Auth.getOrganization(req);
    const capa = req.params.capa as any;
    const idInternacion = req.params.idInternacion as any;
    const desde = req.query.desde as any;
    const hasta = req.query.hasta as any;
    const historialInternacion = await InternacionController.obtenerHistorialInternacion(organizacionId, capa, idInternacion, desde, hasta);
    return res.json(historialInternacion);
});

router.patch('/deshacer', capaMiddleware, async (req: Request, res: Response, next) => {
    const organizacionId = Auth.getOrganization(req);

    const { capa, ambito, idInternacion, completo } = req.body;

    const _completo = await InternacionController.deshacerInternacion(organizacionId, capa, ambito, idInternacion, completo, req);
    return res.status(200).json({ status: _completo });
});

export const InternacionRouter = router;
