import { validateQuery, validateIds, validateEquipment, validateResource, validateEmpty, validateEquipmentAvailability, validateResourceAvailability } from '../middleware/validateInput.js';
import { Router } from 'express';
import { requireAdmin } from '../middleware/requireAdmin.js';
import {
  createEquipmentCatalog,
  createResourceCatalog,
  deleteEquipmentCatalog,
  deleteEquipmentModel,
  deleteResourceCatalog,
  listEquipmentCatalog,
  listResourceCatalog,
  replaceEquipmentCatalog,
  updateResourceCatalog,
  updateEquipmentAvailability,
  updateResourceAvailability,
} from '../controllers/adminCatalogController.js';

const router = Router();

router.use(requireAdmin);
router.use(validateQuery(['search', 'course', 'category', 'year', 'sort', 'name', 'oldName']));

router.get('/equipment', listEquipmentCatalog);
router.post('/equipment', validateEquipment, createEquipmentCatalog);
router.put('/equipment', validateEquipment, replaceEquipmentCatalog);
router.delete('/equipment', validateIds, validateEmpty, deleteEquipmentCatalog);
router.delete('/equipment/:equipment_id', validateIds, validateEmpty, deleteEquipmentModel);
router.patch('/equipment/:equipment_id/availability', validateIds, validateEquipmentAvailability, updateEquipmentAvailability);

router.get('/resources', listResourceCatalog);
router.post('/resources', validateResource, createResourceCatalog);
router.put('/resources/:resource_id', validateIds, validateResource, updateResourceCatalog);
router.delete('/resources/:resource_id', validateIds, validateEmpty, deleteResourceCatalog);
router.patch('/resources/:resource_id/availability', validateIds, validateResourceAvailability, updateResourceAvailability);

export default router;
