import express from 'express';
import { submitInquiryController, getInquiriesController, updateInquiryStatusController } from '../controllers/contact.controller.js';
import { protect, authorize } from '../middlewares/auth.js';
import { USER_ROLES } from '../utils/constants.js';

const router = express.Router();

// Public route for customers to submit contact form
router.post('/', submitInquiryController);

// Protected routes for staff/admin to manage inquiries
router.get('/', protect, authorize(USER_ROLES.STAFF, USER_ROLES.ADMIN), getInquiriesController);
router.patch('/:id/status', protect, authorize(USER_ROLES.STAFF, USER_ROLES.ADMIN), updateInquiryStatusController);

export default router;
