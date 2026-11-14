import { validateQuery, validateReason, validateEmpty, validateUuidParam } from '../middleware/validateInput.js';
import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  approveWaitlistProfile,
  getWaitlistProfile,
  listWaitlist,
  rejectWaitlistProfile,
} from '../controllers/adminWaitlistController.js';

const router = Router();

router.use(requireAdmin);
router.use(validateQuery(['search']));
router.get('/', listWaitlist);
router.get('/:id', validateUuidParam(), getWaitlistProfile);
router.patch('/:id/approve', validateUuidParam(), validateEmpty, approveWaitlistProfile);
router.patch('/:id/reject', validateUuidParam(), validateReason, rejectWaitlistProfile);

export default router;
