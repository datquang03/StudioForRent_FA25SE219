import express from 'express';
import {
  getSetDesignsController,
  getSetDesignByIdController,
  createSetDesignController,
  updateSetDesignController,
  deleteSetDesignController,
  uploadDesignImagesController,
  getSetDesignsByCategoryController,
  getActiveSetDesignsController,
} from '../controllers/setDesign.controller.js';
import { protect, optionalProtect, authorize } from '../middlewares/auth.js';
import { sanitizeInput, validateObjectId } from '../middlewares/validate.js';
import { generalLimiter, uploadLimiter } from '../middlewares/rateLimiter.js';
import { upload, FILE_SIZE_LIMITS, ALLOWED_FILE_TYPES } from '../middlewares/upload.js';
import { USER_ROLES } from '../utils/constants.js';

const router = express.Router();

router.use(sanitizeInput);
router.use(generalLimiter);

router.get('/active', getActiveSetDesignsController);
router.get('/category/:category', getSetDesignsByCategoryController);
router.get('/', getSetDesignsController);
router.get('/:id', optionalProtect, validateObjectId(), getSetDesignByIdController);

router.use(protect);
router.use(authorize(USER_ROLES.STAFF, USER_ROLES.ADMIN));

router.post('/upload-images',
  uploadLimiter,
  upload.array('images', 10, ALLOWED_FILE_TYPES.IMAGES, FILE_SIZE_LIMITS.SET_DESIGN_IMAGE),
  uploadDesignImagesController
);

router.post('/', createSetDesignController);
router.put('/:id', validateObjectId(), updateSetDesignController);
router.delete('/:id', validateObjectId(), deleteSetDesignController);

export default router;