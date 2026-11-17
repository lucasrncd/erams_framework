import express from 'express';
import { createRequest, getUserRequests, cancelRequest } from '../controllers/requestController.js';

const router = express.Router();

router.post('/', createRequest);
router.get('/user/:userId', getUserRequests);
router.patch('/:reqformId/cancel', cancelRequest);

export default router;
