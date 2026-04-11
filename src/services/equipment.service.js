import Equipment from '../models/Equipment/equipment.model.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';
import { EQUIPMENT_STATUS } from '../utils/constants.js';
import { escapeRegex } from '../utils/helpers.js';

export const getAllEquipment = async ({ page = 1, limit = 10, status, search, sortBy = 'createdAt', sortOrder = 'desc' }) => {
  const safePage = Math.max(parseInt(page) || 1, 1);
  const safeLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  const safeSearch = search && search.length > 100 ? search.substring(0, 100) : search;
  
  const query = { isDeleted: false };
  if (status && Object.values(EQUIPMENT_STATUS).includes(status)) { query.status = status; }
  if (safeSearch) {
    const escapedSearch = escapeRegex(safeSearch);
    query.$or = [{ name: { $regex: escapedSearch, $options: 'i' } }, { description: { $regex: escapedSearch, $options: 'i' } }];
  }

  const skip = (safePage - 1) * safeLimit;
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [equipment, total] = await Promise.all([
    Equipment.find(query).sort(sort).skip(skip).limit(safeLimit).select('-__v'),
    Equipment.countDocuments(query),
  ]);

  return { equipment, pagination: { total, page: safePage, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) } };
};

export const getEquipmentById = async (equipmentId) => {
  const equipment = await Equipment.findOne({ _id: equipmentId, isDeleted: false }).select('-__v');
  if (!equipment) throw new NotFoundError('Equipment không tồn tại!');
  return equipment;
};

export const createEquipment = async (equipmentData) => {
  const { name, description, pricePerHour, totalQty, image } = equipmentData;
  if (!name || pricePerHour === undefined || totalQty === undefined) throw new ValidationError('Vui lòng điền đầy đủ thông tin!');
  if (pricePerHour < 0 || totalQty < 0) throw new ValidationError('Giá thuê và số lượng phải >= 0!');

  try {
    const equipment = await Equipment.create({
      name, description, pricePerHour, totalQty, availableQty: totalQty, inUseQty: 0, maintenanceQty: 0, image,
      status: EQUIPMENT_STATUS.AVAILABLE
    });
    return equipment;
  } catch (error) {
    if (error.code === 11000) throw new ValidationError('Tên equipment đã tồn tại!');
    throw error;
  }
};

export const updateEquipment = async (equipmentId, updateData) => {
  const equipment = await Equipment.findById(equipmentId);
  if (!equipment) throw new NotFoundError('Equipment không tồn tại!');

  const { name, description, pricePerHour, totalQty, image } = updateData;
  if (pricePerHour !== undefined && pricePerHour < 0) throw new ValidationError('Giá thuê phải >= 0!');
  if (totalQty !== undefined) {
    if (totalQty < 0) throw new ValidationError('Số lượng phải >= 0!');
    equipment.totalQty = totalQty;
    equipment.availableQty = totalQty; // Simpler logic for CMS
  }

  try {
    if (name) equipment.name = name;
    if (description !== undefined) equipment.description = description;
    if (pricePerHour !== undefined) equipment.pricePerHour = pricePerHour;
    if (image !== undefined) equipment.image = image;
    await equipment.save();
    return equipment;
  } catch (error) {
    if (error.code === 11000) throw new ValidationError('Tên equipment đã tồn tại!');
    throw error;
  }
};

export const deleteEquipment = async (equipmentId) => {
  const equipment = await Equipment.findById(equipmentId);
  if (!equipment) throw new NotFoundError('Equipment không tồn tại!');
  equipment.isDeleted = true;
  equipment.status = EQUIPMENT_STATUS.MAINTENANCE;
  await equipment.save();
  return { message: 'Xóa equipment thành công!' };
};
