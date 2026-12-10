import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/authenticate.js';
import {
  getAdminDashboard,
  getAdminAnalytics,
  getAdminActivity,
} from '../controllers/admin.controller.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', getAdminDashboard);
router.get('/analytics', getAdminAnalytics);
router.get('/activity', getAdminActivity);

export default router;
