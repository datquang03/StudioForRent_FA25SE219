import SetDesign from '../models/SetDesign/setDesign.model.js';
import { ValidationError, NotFoundError } from '../utils/errors.js';
import { SET_DESIGN_CATEGORIES } from '../utils/constants.js';

export const getSetDesigns = async ({ page = 1, limit = 10, category, search, sortBy = 'createdAt', sortOrder = 'desc' }) => {
  const safePage = Math.max(parseInt(page) || 1, 1);
  const safeLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);

  const query = { isActive: true };
  if (category && category !== 'all') {
    query.category = category;
  }
  if (search) {
    query.$or = [{ name: { $regex: search, $options: 'i' } }, { description: { $regex: search, $options: 'i' } }];
  }

  const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
  const skip = (safePage - 1) * safeLimit;

  const [designs, total] = await Promise.all([
    SetDesign.find(query).sort(sortOptions).skip(skip).limit(safeLimit),
    SetDesign.countDocuments(query),
  ]);

  return {
    designs,
    pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) },
  };
};

export const getSetDesignById = async (id, options = {}) => {
  const design = await SetDesign.findById(id);
  if (!design) throw new NotFoundError('Set design không tồn tại');
  if (options.publicOnly && !design.isActive) throw new NotFoundError('Set design không tồn tại hoặc đã bị ẩn');
  return design;
};

export const createSetDesign = async (designData) => {
  if (!designData.name || !designData.description) throw new ValidationError('Tên và mô tả là bắt buộc');
  if (designData.price !== undefined && (isNaN(designData.price) || designData.price < 0)) throw new ValidationError('Giá phải là số không âm');
  if (designData.category && !SET_DESIGN_CATEGORIES.includes(designData.category)) throw new ValidationError('Danh mục không hợp lệ');

  const design = new SetDesign({
    name: designData.name,
    description: designData.description,
    price: designData.price || 0,
    images: designData.images || [],
    isActive: designData.isActive !== undefined ? designData.isActive : true,
    category: designData.category || 'other',
    tags: designData.tags || [],
  });

  await design.save();
  return design;
};

export const updateSetDesign = async (id, updateData) => {
  if (updateData.price !== undefined && (isNaN(updateData.price) || updateData.price < 0)) throw new ValidationError('Giá phải là số không âm');
  if (updateData.category && !SET_DESIGN_CATEGORIES.includes(updateData.category)) throw new ValidationError('Danh mục không hợp lệ');

  const design = await SetDesign.findByIdAndUpdate(id, { ...updateData, updatedAt: new Date() }, { new: true, runValidators: true });
  if (!design) throw new NotFoundError('Set design không tồn tại');
  return design;
};

export const deleteSetDesign = async (id) => {
  const design = await SetDesign.findByIdAndUpdate(id, { isActive: false, updatedAt: new Date() }, { new: true });
  if (!design) throw new NotFoundError('Set design không tồn tại');
  return design;
};

export const getSetDesignsByCategory = async (category) => {
  return await SetDesign.find({ category, isActive: true }).sort({ createdAt: -1 });
};

export const getActiveSetDesigns = async () => {
  return await SetDesign.find({ isActive: true }).sort({ createdAt: -1 }).limit(10);
};
