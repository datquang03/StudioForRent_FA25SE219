import Studio from '../models/Studio/studio.model.js';
import { STUDIO_STATUS } from '../utils/constants.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import { escapeRegex } from '../utils/helpers.js';
import { cacheGet, cacheSet } from '../utils/cache.js';

export const getAllStudios = async ({ page = 1, limit = 10, status, search, sortBy = 'createdAt', sortOrder = 'desc' }) => {
  const safePage = Math.max(parseInt(page) || 1, 1);
  const safeLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  const safeSearch = search && search.length > 100 ? search.substring(0, 100) : search;
  
  const query = {};
  if (status && Object.values(STUDIO_STATUS).includes(status)) { query.status = status; }
  if (safeSearch) {
    const escapedSearch = escapeRegex(safeSearch);
    query.$or = [{ name: { $regex: escapedSearch, $options: 'i' } }, { description: { $regex: escapedSearch, $options: 'i' } }];
  }
  
  const skip = (safePage - 1) * safeLimit;
  const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
  
  const [studios, total] = await Promise.all([
    Studio.find(query).sort(sortOptions).skip(skip).limit(safeLimit).lean(),
    Studio.countDocuments(query),
  ]);
  
  return { studios, pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) } };
};

export const getStudioById = async (studioId, options = {}) => {
  const cacheKey = `studio:${studioId}`;
  const cachedStudio = await cacheGet(cacheKey);
  if (cachedStudio) {
    if (options.publicOnly && cachedStudio.status !== STUDIO_STATUS.ACTIVE) throw new NotFoundError('Studio không tồn tại!');
    return cachedStudio;
  }
  
  const studio = await Studio.findById(studioId).lean();
  if (!studio) throw new NotFoundError('Studio không tồn tại!');
  if (options.publicOnly && studio.status !== STUDIO_STATUS.ACTIVE) throw new NotFoundError('Studio không tồn tại!');
  
  await cacheSet(cacheKey, studio, 300);
  return studio;
};

export const createStudio = async (studioData) => {
  const { name, description, area, location, basePricePerHour, capacity, images, video } = studioData;
  if (!name || !description || !area || !location || !basePricePerHour || !capacity) throw new ValidationError('Thiếu thông tin bắt buộc.');
  
  const studio = await Studio.create({ name, description, area, location, basePricePerHour, capacity, images: images || [], video: video || null, status: STUDIO_STATUS.ACTIVE });
  return studio;
};

export const updateStudio = async (studioId, updateData) => {
  const studio = await Studio.findById(studioId);
  if (!studio) throw new NotFoundError('Studio không tồn tại!');
  
  const allowedUpdates = ['name', 'description', 'area', 'location', 'basePricePerHour', 'capacity', 'images', 'video', 'status'];
  allowedUpdates.forEach((field) => { if (updateData[field] !== undefined) studio[field] = updateData[field]; });
  
  await studio.save();
  await cacheSet(`studio:${studioId}`, null);
  return studio;
};

export const deleteStudio = async (studioId) => {
  const studio = await Studio.findById(studioId);
  if (!studio) throw new NotFoundError('Studio không tồn tại!');
  await Studio.findByIdAndDelete(studioId);
  await cacheSet(`studio:${studioId}`, null);
  return { message: 'Xóa studio thành công!' };
};
