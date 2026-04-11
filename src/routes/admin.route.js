import express from 'express';
import {
  getStaffList,
  getStaff,
  deactivateStaff,
  activateStaff,
} from '../controllers/admin.controller.js';
import { protect, authorize } from '../middlewares/auth.js';
import { USER_ROLES } from '../utils/constants.js';
import { validateObjectId, sanitizeInput } from '../middlewares/validate.js';
import { adminLimiter, searchLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Apply sanitization and rate limiting to all routes
router.use(sanitizeInput);
router.use(adminLimiter);

router.use(protect);

// Staff Management - Accessible by Admin only
router.get('/staff', authorize(USER_ROLES.ADMIN), searchLimiter, getStaffList);
router.get('/staff/:id', authorize(USER_ROLES.ADMIN), validateObjectId(), getStaff);
router.patch('/staff/:id/deactivate', authorize(USER_ROLES.ADMIN), validateObjectId(), deactivateStaff);
router.patch('/staff/:id/activate', authorize(USER_ROLES.ADMIN), validateObjectId(), activateStaff);

export default router;
