import { validateQuery, validateIds, validateProgress, validateEmpty } from '../middleware/validateInput.js';
import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  getAdminRequestCounts,
  listAdminRequests,
} from '../controllers/adminRequestsController.js';
import {
  archiveAdminRequest,
  deleteAdminRequest,
  restoreAdminRequest,
  updateAdminRequestProgress,
} from '../controllers/adminRequestActionsController.js';

const router = Router();

router.use(requireAdmin);
router.use(validateQuery(['type', 'status', 'search']));
router.get('/counts', getAdminRequestCounts);
router.get('/', listAdminRequests);
router.patch('/:id/progress', validateIds, validateProgress, updateAdminRequestProgress);
router.patch('/:id/archive', validateIds, validateEmpty, archiveAdminRequest);
router.patch('/:id/restore', validateIds, validateEmpty, restoreAdminRequest);
router.delete('/:id', validateIds, validateEmpty, deleteAdminRequest);
router.get('/:type', listAdminRequests);

export default router;
