import express from 'express';
import {
  getEquipmentList,
  getEquipment,
  createEquipmentController,
  updateEquipmentController,
  deleteEquipmentController,
} from '../controllers/equipment.controller.js';
import { protect, authorize } from '../middlewares/auth.js';
import { USER_ROLES } from '../utils/constants.js';
import { validateEquipmentCreation, validateEquipmentUpdate, validateObjectId, sanitizeInput } from '../middlewares/validate.js';
import { generalLimiter, searchLimiter } from '../middlewares/rateLimiter.js';
import { upload, handleMulterError, ALLOWED_FILE_TYPES, FILE_SIZE_LIMITS } from '../middlewares/upload.js';

const router = express.Router();

router.use(sanitizeInput);
router.use(generalLimiter);

router.get('/', searchLimiter, getEquipmentList);
router.get('/:id', validateObjectId(), searchLimiter, getEquipment);

router.use(protect);
router.use(authorize(USER_ROLES.STAFF, USER_ROLES.ADMIN));

const uploadSingleImage = upload.single('image');

router.post('/',
  (req, res, next) => { uploadSingleImage(req, res, (err) => { if (err) return handleMulterError(err, req, res, next); next(); }); },
  validateEquipmentCreation,
  createEquipmentController
);

router.patch('/:id',
  validateObjectId(),
  (req, res, next) => { uploadSingleImage(req, res, (err) => { if (err) return handleMulterError(err, req, res, next); next(); }); },
  validateEquipmentUpdate,
  updateEquipmentController
);

router.delete('/:id', validateObjectId(), deleteEquipmentController);

export default router;
