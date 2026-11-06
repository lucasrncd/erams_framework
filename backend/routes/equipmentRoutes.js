import express from 'express';
import { getEquipments } from '../controllers/equipmentController.js';

const router = express.Router();
router.get('/', getEquipments);
export default router;
