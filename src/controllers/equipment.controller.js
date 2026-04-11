import asyncHandler from 'express-async-handler';
import {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from '../services/equipment.service.js';
import { uploadImage } from '../services/upload.service.js';
import { VALIDATION_MESSAGES } from '../utils/constants.js';

export const getEquipmentList = asyncHandler(async (req, res) => {
  const result = await getAllEquipment({
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
    search: req.query.search,
    sortBy: req.query.sortBy,
    sortOrder: req.query.sortOrder,
  });

  res.status(200).json({ success: true, message: 'Lấy danh sách thiết bị thành công!', data: result });
});

export const getEquipment = asyncHandler(async (req, res) => {
  const equipment = await getEquipmentById(req.params.id);
  res.status(200).json({ success: true, message: 'Lấy thông tin thiết bị thành công!', data: equipment });
});

export const createEquipmentController = asyncHandler(async (req, res) => {
  const equipmentData = { ...req.body };
  if (req.file) {
    const fileBase64 = req.file.buffer.toString('base64');
    const result = await uploadImage({ buffer: req.file.buffer, originalname: req.file.originalname }, { folder: 'studio-rental/equipment' });
    equipmentData.image = result.url;
  }
  const equipment = await createEquipment(equipmentData);
  res.status(201).json({ success: true, message: 'Thêm thiết bị thành công!', data: equipment });
});

export const updateEquipmentController = asyncHandler(async (req, res) => {
  const equipmentData = { ...req.body };
  if (req.file) {
    const fileBase64 = req.file.buffer.toString('base64');
    const result = await uploadImage({ buffer: req.file.buffer, originalname: req.file.originalname }, { folder: 'studio-rental/equipment' });
    equipmentData.image = result.url;
  }
  const equipment = await updateEquipment(req.params.id, equipmentData);
  res.status(200).json({ success: true, message: 'Cập nhật thiết bị thành công!', data: equipment });
});

export const deleteEquipmentController = asyncHandler(async (req, res) => {
  const result = await deleteEquipment(req.params.id);
  res.status(200).json({ success: true, message: result.message });
});
