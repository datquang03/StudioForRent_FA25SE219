import Service from '../models/Service/service.model.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';
import { SERVICE_STATUS } from '../utils/constants.js';
import { escapeRegex } from '../utils/helpers.js';

export const getAllServices = async ({ page = 1, limit = 10, search = '', status = '' }) => {
  const safePage = Math.max(parseInt(page) || 1, 1);
  const safeLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  const safeSearch = search && search.length > 100 ? search.substring(0, 100) : search;
  
  const skip = (safePage - 1) * safeLimit;
  const query = {};

  if (safeSearch) {
    const escapedSearch = escapeRegex(safeSearch);
    query.$or = [
      { name: { $regex: escapedSearch, $options: 'i' } },
      { description: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  if (status && Object.values(SERVICE_STATUS).includes(status)) {
    query.status = status;
  }

  const [services, total] = await Promise.all([
    Service.find(query).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    Service.countDocuments(query),
  ]);

  return {
    services,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit),
    },
  };
};

export const getAvailableServices = async () => {
  return await Service.find({ status: SERVICE_STATUS.ACTIVE, isAvailable: true })
    .sort({ name: 1 })
    .select('name description pricePerUse')
    .lean();
};

export const getServiceById = async (serviceId) => {
  const service = await Service.findById(serviceId);
  if (!service) throw new NotFoundError('Dịch vụ không tồn tại!');
  return service;
};

export const createService = async ({ name, description, pricePerUse }) => {
  try {
    return await Service.create({
      name: name.trim(),
      description: description?.trim() || '',
      pricePerUse,
      status: SERVICE_STATUS.ACTIVE,
      isAvailable: true,
    });
  } catch (error) {
    if (error.code === 11000) throw new ValidationError('Tên dịch vụ đã tồn tại!');
    throw error;
  }
};

export const updateService = async (serviceId, { name, description, pricePerUse, status }) => {
  const service = await Service.findById(serviceId);
  if (!service) throw new NotFoundError('Dịch vụ không tồn tại!');

  try {
    if (name) service.name = name.trim();
    if (description !== undefined) service.description = description?.trim() || '';
    if (pricePerUse !== undefined) service.pricePerUse = pricePerUse;
    if (status) service.status = status;

    await service.save();
    return service;
  } catch (error) {
    if (error.code === 11000) throw new ValidationError('Tên dịch vụ đã tồn tại!');
    throw error;
  }
};

export const deleteService = async (serviceId) => {
  const service = await Service.findByIdAndDelete(serviceId);
  if (!service) throw new NotFoundError('Dịch vụ không tồn tại!');
  return { message: 'Xóa dịch vụ thành công!' };
};
