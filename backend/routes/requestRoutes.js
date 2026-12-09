import express from 'express';
import { createRequest, getActiveRequests, getUserRequests, cancelRequest, requestReturnItem } from '../controllers/requestController.js';

const router = express.Router();

router.post('/', createRequest);
router.get('/', getActiveRequests);
router.get('/user/:userId', getUserRequests);
router.patch('/:reqformId/cancel', cancelRequest);
router.patch('/:reqformId/return-item', requestReturnItem);

export default router;
