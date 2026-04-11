import express from 'express';
import { getBlogsController, getBlogBySlugController, createBlogController, updateBlogController, deleteBlogController } from '../controllers/blog.controller.js';
import { protect, authorize, optionalProtect } from '../middlewares/auth.js';
import { USER_ROLES } from '../utils/constants.js';
import { upload, handleMulterError, ALLOWED_FILE_TYPES, FILE_SIZE_LIMITS } from '../middlewares/upload.js';
import { uploadLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Upload middleware with explicit file type and size constraints for blog thumbnails
const uploadBlogThumbnail = upload.single('thumbnail', ALLOWED_FILE_TYPES.IMAGES, FILE_SIZE_LIMITS.STUDIO_IMAGE);

// Public routes (Guest Mode) - optionalProtect to detect staff/admin for draft access
router.get('/', optionalProtect, getBlogsController);
router.get('/:slug', optionalProtect, getBlogBySlugController);

// Protected routes (Admin/Staff only)
router.use(protect, authorize(USER_ROLES.STAFF, USER_ROLES.ADMIN));

router.post('/', uploadLimiter,
  (req, res, next) => { uploadBlogThumbnail(req, res, (err) => { if (err) return handleMulterError(err, req, res, next); next(); }); },
  createBlogController
);
router.put('/:id', uploadLimiter,
  (req, res, next) => { uploadBlogThumbnail(req, res, (err) => { if (err) return handleMulterError(err, req, res, next); next(); }); },
  updateBlogController
);
router.delete('/:id', deleteBlogController);

export default router;
