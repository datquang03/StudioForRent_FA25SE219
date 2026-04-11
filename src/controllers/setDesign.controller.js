import asyncHandler from 'express-async-handler';
import {
  getSetDesigns,
  getSetDesignById,
  createSetDesign,
  updateSetDesign,
  deleteSetDesign,
  getSetDesignsByCategory,
  getActiveSetDesigns,
} from '../services/setDesign.service.js';
import { uploadMultipleImages } from '../services/upload.service.js';

export const getSetDesignsController = asyncHandler(async (req, res) => {
  const options = {
    page: parseInt(req.query.page) || 1,
    limit: parseInt(req.query.limit) || 10,
    category: req.query.category,
    search: req.query.search,
    sortBy: req.query.sortBy || 'createdAt',
    sortOrder: req.query.sortOrder || 'desc',
  };

  const result = await getSetDesigns(options);
  res.status(200).json({ success: true, data: result.designs, pagination: result.pagination });
});

export const getSetDesignByIdController = asyncHandler(async (req, res) => {
  const isStaffOrAdmin = req.user && ['staff', 'admin'].includes(req.user.role);
  const publicOnly = !isStaffOrAdmin;
  const design = await getSetDesignById(req.params.id, { publicOnly });
  res.status(200).json({ success: true, data: design });
});

export const createSetDesignController = asyncHandler(async (req, res) => {
  const design = await createSetDesign(req.body);
  res.status(201).json({ success: true, message: 'Tạo set design thành công', data: design });
});

export const updateSetDesignController = asyncHandler(async (req, res) => {
  const design = await updateSetDesign(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Cập nhật set design thành công', data: design });
});

export const deleteSetDesignController = asyncHandler(async (req, res) => {
  const design = await deleteSetDesign(req.params.id);
  res.status(200).json({ success: true, message: 'Xóa set design thành công', data: design });
});

export const uploadDesignImagesController = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400); throw new Error('No images provided');
  }
  if (req.files.length > 10) {
    res.status(400); throw new Error('Cannot upload more than 10 images at once');
  }

  const results = await uploadMultipleImages(req.files, { folder: 'studio-rental/set-designs' });
  const imageUrls = results.map(img => img.url);

  res.status(200).json({
    success: true,
    message: `${results.length} image(s) uploaded successfully`,
    data: { imageUrls, count: imageUrls.length },
  });
});

export const getSetDesignsByCategoryController = asyncHandler(async (req, res) => {
  const designs = await getSetDesignsByCategory(req.params.category);
  res.status(200).json({ success: true, data: designs });
});

export const getActiveSetDesignsController = asyncHandler(async (req, res) => {
  const designs = await getActiveSetDesigns();
  res.status(200).json({ success: true, data: designs });
});