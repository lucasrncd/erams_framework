import express from 'express';
import {
  getEquipments,
  createEquipment,
  updateEquipmentGroup,
  deleteEquipmentGroup,
  deleteEquipmentModel,
} from '../controllers/equipmentController.js';

const router = express.Router();

router.get('/', getEquipments);
router.post('/', createEquipment);

// Group mutations
router.put('/group/:equipmentName', updateEquipmentGroup);
router.put('/group', updateEquipmentGroup);
router.put('/', updateEquipmentGroup);

router.delete('/group/:equipmentName', deleteEquipmentGroup);
router.delete('/group', deleteEquipmentGroup);

// Model deletion
router.delete('/model/:id', deleteEquipmentModel);
router.delete('/:id', deleteEquipmentModel);
router.delete('/', deleteEquipmentGroup);

export default router;
