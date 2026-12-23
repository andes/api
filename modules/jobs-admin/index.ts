import { agendaAdminService } from '../../jobs/agenda/agenda-admin.service';
import { JobsAdminController } from './jobs-admin.controller';

const controller = new JobsAdminController(agendaAdminService);

export { controller as jobsAdminController };
export { JobsAdminController };
