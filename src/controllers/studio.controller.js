import asyncHandler from 'express-async-handler';
import {
  getAllStudios,
  getStudioById,
  createStudio,
  updateStudio,
  deleteStudio,
} from '../services/studio.service.js';
import { uploadMultipleImages, uploadVideo } from '../services/upload.service.js';
import { VALIDATION_MESSAGES } from '../utils/constants.js';

export const getStudios = asyncHandler(async (req, res) => {
  const result = await getAllStudios({
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
    search: req.query.search,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder,
  });

  res.status(200).json({ success: true, message: 'Lấy danh sách studios thành công!', data: result });
});

export const getActiveStudiosController = asyncHandler(async (req, res) => {
  const result = await getAllStudios({
    page: req.query.page,
    limit: req.query.limit,
    status: 'active',
    search: req.query.search,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder,
  });

  res.status(200).json({ success: true, message: 'Lấy danh sách studios thành công!', data: result });
});

export const getStudio = asyncHandler(async (req, res) => {
  const isStaffOrAdmin = req.user && ['staff', 'admin'].includes(req.user.role);
  const studio = await getStudioById(req.params.id, { publicOnly: !isStaffOrAdmin });

  res.status(200).json({ success: true, message: 'Lấy thông tin studio thành công!', data: studio });
});

export const createStudioController = asyncHandler(async (req, res) => {
  const studio = await createStudio(req.body);
  res.status(201).json({ success: true, message: 'Tạo studio thành công!', data: studio });
});

export const updateStudioController = asyncHandler(async (req, res) => {
  const studio = await updateStudio(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Cập nhật studio thành công!', data: studio });
});

export const activateStudio = asyncHandler(async (req, res) => {
  const studio = await updateStudio(req.params.id, { status: 'active' });
  res.status(200).json({ success: true, message: 'Kích hoạt studio thành công!', data: studio });
});

export const deactivateStudio = asyncHandler(async (req, res) => {
  const studio = await updateStudio(req.params.id, { status: 'inactive' });
  res.status(200).json({ success: true, message: 'Vô hiệu hóa studio thành công!', data: studio });
});

export const setMaintenanceStudio = asyncHandler(async (req, res) => {
  const studio = await updateStudio(req.params.id, { status: 'maintenance' });
  res.status(200).json({ success: true, message: 'Chuyển studio sang trạng thái bảo trì!', data: studio });
});

export const deleteStudioController = asyncHandler(async (req, res) => {
  const result = await deleteStudio(req.params.id);
  res.status(200).json({ success: true, message: result.message });
});

export const uploadStudioMedia = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const files = req.files || {};
  let studio;
  const updateData = {};

  if (files.images && files.images.length > 0) {
    const imageResults = await uploadMultipleImages(files.images, { folder: `studio-rental/studios/${id}` });
    const newImageUrls = imageResults.map(img => img.url);
    if (req.body.keptImages !== undefined) {
      let keptImages = Array.isArray(req.body.keptImages) ? req.body.keptImages : [req.body.keptImages];
      updateData.images = [...keptImages.filter(i => i), ...newImageUrls];
    } else {
      const currentStudio = await getStudioById(id);
      updateData.images = [...(currentStudio.images || []), ...newImageUrls];
    }
  } else if (req.body.keptImages !== undefined) {
    let keptImages = Array.isArray(req.body.keptImages) ? req.body.keptImages : [req.body.keptImages];
    updateData.images = keptImages.filter(i => i);
  }

  if (files.video && files.video.length > 0) {
    const videoResult = await uploadVideo(files.video[0], { folder: `studio-rental/studios/${id}/videos` });
    updateData.video = videoResult.url;
  }

  if (Object.keys(updateData).length > 0) {
    studio = await updateStudio(id, updateData);
  } else {
    throw new Error('Không có file media nào được cung cấp!');
  }

  res.status(200).json({
    success: true,
    message: 'Upload media studio thành công!',
    data: { studio }
  });
});
