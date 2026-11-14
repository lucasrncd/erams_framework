import { validateQuery } from '../middleware/validateInput.js';
import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  getDashboardStats,
  getEquipmentUsage,
  getRequestorsReport,
} from '../controllers/adminDashboardController.js';

const router = Router();

router.use(requireAdmin);
router.use(validateQuery(['type', 'range', 'limit']));
router.get('/stats', getDashboardStats);
router.get('/equipment-usage', getEquipmentUsage);
router.get('/requestors', getRequestorsReport);

export default router;
