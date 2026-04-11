import express from 'express';
import {
  getServices,
  getAvailableServicesController,
  getService,
  createServiceController,
  updateServiceController,
  deleteServiceController,
} from '../controllers/service.controller.js';
import { protect, authorize } from '../middlewares/auth.js';
import { USER_ROLES } from '../utils/constants.js';
import { validateServiceCreation, validateServiceUpdate, validateObjectId, sanitizeInput } from '../middlewares/validate.js';
import { generalLimiter, searchLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

router.use(sanitizeInput);
router.use(generalLimiter);

router.get('/', searchLimiter, getServices);
router.get('/available', searchLimiter, getAvailableServicesController);
router.get('/:id', validateObjectId(), searchLimiter, getService);

router.use(protect);
router.use(authorize(USER_ROLES.STAFF, USER_ROLES.ADMIN));

router.post('/', validateServiceCreation, createServiceController);
router.patch('/:id', validateObjectId(), validateServiceUpdate, updateServiceController);
router.delete('/:id', validateObjectId(), deleteServiceController);

export default router;
