import express from 'express';
import { getBlogsController, getBlogBySlugController, createBlogController, updateBlogController, deleteBlogController } from '../controllers/blog.controller.js';
import { protect, authorize } from '../middlewares/auth.js';
import { USER_ROLES } from '../utils/constants.js';
import { upload, ALLOWED_FILE_TYPES, FILE_SIZE_LIMITS } from '../middlewares/upload.js';
import { uploadLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Public routes (Guest Mode)
router.get('/', getBlogsController);
router.get('/:slug', getBlogBySlugController);

// Protected routes (Admin/Staff only)
router.use(protect, authorize(USER_ROLES.STAFF, USER_ROLES.ADMIN));

router.post('/', uploadLimiter, upload.single('thumbnail'), createBlogController);
router.put('/:id', uploadLimiter, upload.single('thumbnail'), updateBlogController);
router.delete('/:id', deleteBlogController);

export default router;
