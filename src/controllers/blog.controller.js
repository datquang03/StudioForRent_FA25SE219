import Blog from '../models/Blog/blog.model.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';
import { uploadImage, deleteFile } from '../services/upload.service.js';

const generateSlug = (title) => {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now();
};

export const getBlogsController = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const query = {};
    if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'staff')) {
      query.status = 'published';
    } else if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [blogs, total] = await Promise.all([
      Blog.find(query).populate('authorId', 'fullName avatar').sort({ createdAt: -1 }).skip(parseInt(skip)).limit(parseInt(limit)),
      Blog.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      data: blogs,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

export const getBlogBySlugController = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const query = { slug };
    // Guests can only access published posts; staff/admin can access any status
    if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'staff')) {
      query.status = 'published';
    }
    const blog = await Blog.findOneAndUpdate(query, { $inc: { views: 1 } }, { new: true }).populate('authorId', 'fullName avatar');
    if (!blog) throw new NotFoundError('Không tìm thấy bài viết.');

    res.status(200).json({ success: true, data: blog });
  } catch (error) {
    next(error);
  }
};

export const createBlogController = async (req, res, next) => {
  try {
    const { title, content, summary, status } = req.body;
    if (!title || !content) throw new ValidationError('Vui lòng nhập tiêu đề và nội dung.');

    let thumbnailUrl = '';
    if (req.file) {
      const uploadResult = await uploadImage({ buffer: req.file.buffer, originalname: req.file.originalname }, { folder: 'blogs' });
      thumbnailUrl = uploadResult.url;
    }

    const blog = await Blog.create({
      title,
      slug: generateSlug(title),
      content,
      summary: summary || '',
      status: status || 'draft',
      thumbnail: thumbnailUrl,
      authorId: req.user._id
    });

    res.status(201).json({ success: true, data: blog, message: 'Tạo bài viết thành công.' });
  } catch (error) {
    next(error);
  }
};

export const updateBlogController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, summary, status } = req.body;
    
    const blog = await Blog.findById(id);
    if (!blog) throw new NotFoundError('Không tìm thấy bài viết.');

    let updateData = { content, summary, status };
    if (title && title !== blog.title) {
      updateData.title = title;
      updateData.slug = generateSlug(title);
    }

    if (req.file) {
      const uploadResult = await uploadImage({ buffer: req.file.buffer, originalname: req.file.originalname }, { folder: 'blogs' });
      updateData.thumbnail = uploadResult.url;
      if (blog.thumbnail) {
         try { await deleteFile(blog.thumbnail); } catch(e) {}
      }
    }

    const updatedBlog = await Blog.findByIdAndUpdate(id, updateData, { new: true });
    res.status(200).json({ success: true, data: updatedBlog, message: 'Cập nhật bài viết thành công.' });
  } catch (error) {
    next(error);
  }
};

export const deleteBlogController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) throw new NotFoundError('Không tìm thấy bài viết.');
    
    if (blog.thumbnail) {
      try { await deleteFile(blog.thumbnail); } catch(e) {}
    }

    res.status(200).json({ success: true, message: 'Đã xóa bài viết thành công.' });
  } catch (error) {
    next(error);
  }
};
