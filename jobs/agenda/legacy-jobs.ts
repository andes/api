export interface LegacyJobManifestEntry {
    name: string;
    action: string;
    description: string;
    defaultCron: string;
    defaultEnabled: boolean;
}

export const LEGACY_JOB_DEFAULT_CRON = '0 0 0 1 1 *';

function legacyJob(name: string, description: string): LegacyJobManifestEntry {
    return {
        name,
        action: `./jobs/${name}`,
        description,
        defaultCron: LEGACY_JOB_DEFAULT_CRON,
        defaultEnabled: false,
    };
}

export const LEGACY_JOB_MANIFEST: LegacyJobManifestEntry[] = [
    legacyJob('actualizarAgendasJob', 'Actualiza tipos de turno y estados de agendas del día anterior'),
    legacyJob('actualizarCarpetasJob', 'Migra carpetas de pacientes desde SIPS a ANDES'),
    legacyJob('actualizarEstadosAgenda', 'Actualiza estados de agendas para un rango de fechas histórico'),
    legacyJob('actualizarEstadosDispensa', 'Actualiza estados de dispensa de recetas notificadas en la app'),
    legacyJob('actualizar-inscriptos-fallecidos', 'Marca como fallecidos los inscriptos de vacunación según el servicio de fallecidos'),
    legacyJob('actualizar-inscriptosJob', 'Completa fecha y prestación de vacunación en inscripciones existentes'),
    legacyJob('actualizarTurnosDelDiaJob', 'Actualiza los turnos del día en las agendas'),
    legacyJob('actualizarTurnosMobile', 'Actualiza la información de turnos para la app mobile'),
    legacyJob('campaniasSaludJob', 'Envía notificaciones push de campañas de salud vigentes'),
    legacyJob('censoMensualJob', 'Calcula y almacena el censo mensual de internación'),
    legacyJob('CIT-219', 'Codifica turnos ambulatorios validados con diagnósticos faltantes'),
    legacyJob('demanda-insatisfecha-corregir', 'Cierra demandas insatisfechas cuando existe un turno asignado'),
    legacyJob('desactivarUsuarios', 'Desactiva organizaciones de usuarios sin actividad reciente'),
    legacyJob('encuestaSatisfaccion', 'Envía encuestas de satisfacción a pacientes'),
    legacyJob('exportCovid19', 'Exporta prestaciones de COVID-19 al sistema de vigilancia'),
    legacyJob('farmaciasJob', 'Descarga turnos y datos de farmacias para el período próximo'),
    legacyJob('fueraDeAgendaJob', 'Exporta prestaciones ambulatorias fuera de agenda a PECAS'),
    legacyJob('jobEspecialidadExport', 'Exporta profesionales y especialidades a BI'),
    legacyJob('jobExportFichasSnvsSisa', 'Exporta fichas SNVS a SISA'),
    legacyJob('jobExportNexosSisa', 'Exporta nexos de casos a SISA'),
    legacyJob('jobLAMP', 'Importa resultados LAMP pendientes de epidemiología'),
    legacyJob('jobMapaDeCamasExport', 'Exporta el mapa de camas y altas a BI'),
    legacyJob('jobRecetaControl', 'Genera recetas faltantes desde controles de recetas pendientes'),
    legacyJob('pecasConsolidadoJob', 'Consolida los datos de PECAS del día anterior'),
    legacyJob('perfilesJob', 'Actualiza los perfiles de usuarios según sus permisos'),
    legacyJob('perinatalUpdateJob', 'Actualiza fechas de fin de embarazo en carnets perinatales'),
    legacyJob('recordarTurnosJob', 'Encola y envía recordatorios de turnos por SMS'),
    legacyJob('recordatorioAgendaJob', 'Encola y envía recordatorios de turnos por SMS (alias legacy)'),
    legacyJob('recordatorioTurnos', 'Envía recordatorios de turnos de agendas próximas'),
    legacyJob('roboSenderJob', 'Envía notificaciones y mensajes programados (email, SMS, push, exportaciones)'),
    legacyJob('vencimientoPrestacion', 'Marca como vencidas las prestaciones pendientes o en auditoría'),
    legacyJob('vencimientoRecetas', 'Actualiza recetas pendientes a vigentes y vigentes a vencidas'),
    legacyJob('verificaMatriculasGrado', 'Verifica y actualiza vencimiento de matrículas de grado'),
    legacyJob('verificaMatriculasPosgrado', 'Verifica y actualiza vencimiento de matrículas de posgrado'),
];
