import { validateQuery } from '../middleware/validateInput.js';
import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { listArchivedRequests } from '../controllers/adminRequestsController.js';

const router = Router();

router.use(requireAdmin);
router.use(validateQuery(['search']));
router.get('/:type', listArchivedRequests);

export default router;
