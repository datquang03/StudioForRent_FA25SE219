import asyncHandler from 'express-async-handler';
import {
  getAllServices,
  getAvailableServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from '../services/service.service.js';
import { updateStudio } from '../services/studio.service.js';
import { VALIDATION_MESSAGES } from '../utils/constants.js';

export const getServices = asyncHandler(async (req, res) => {
  const result = await getAllServices({
    page: req.query.page,
    limit: req.query.limit,
    search: req.query.search,
    status: req.query.status,
  });
  res.status(200).json({ success: true, message: 'Lấy danh sách dịch vụ thành công!', data: result });
});

export const getAvailableServicesController = asyncHandler(async (req, res) => {
  const services = await getAvailableServices();
  res.status(200).json({ success: true, message: 'Lấy danh sách dịch vụ có sẵn thành công!', data: services });
});

export const getService = asyncHandler(async (req, res) => {
  const service = await getServiceById(req.params.id);
  res.status(200).json({ success: true, message: 'Lấy thông tin dịch vụ thành công!', data: service });
});

export const createServiceController = asyncHandler(async (req, res) => {
  const service = await createService(req.body);
  res.status(201).json({ success: true, message: 'Tạo dịch vụ thành công!', data: service });
});

export const updateServiceController = asyncHandler(async (req, res) => {
  const service = await updateService(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Cập nhật dịch vụ thành công!', data: service });
});

export const deleteServiceController = asyncHandler(async (req, res) => {
  const result = await deleteService(req.params.id);
  res.status(200).json({ success: true, message: result.message });
});
