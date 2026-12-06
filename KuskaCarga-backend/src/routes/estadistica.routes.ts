import { Router } from 'express';
import { authenticate, requireRoles } from '../middlewares/auth.middleware';
import { controller as c } from '../controllers/estadistica.controller';
import { authLimit, aiLimit } from '../middlewares/rate.middleware';
export const router = Router();
router.get('/estadisticas/mercado', authenticate, requireRoles(), c.get_estadisticas_mercado);
router.get('/estadisticas/ventas', authenticate, requireRoles(), c.get_estadisticas_ventas);
router.get('/estadisticas/demanda', authenticate, requireRoles(), c.get_estadisticas_demanda);
router.get('/dashboard', authenticate, requireRoles(), c.get_dashboard);
