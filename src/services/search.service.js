import Studio from '../models/Studio/studio.model.js';
import Equipment from '../models/Equipment/equipment.model.js';
import Service from '../models/Service/service.model.js';
import SetDesign from '../models/SetDesign/setDesign.model.js';
import { escapeRegex } from '../utils/helpers.js';
import { STUDIO_STATUS, EQUIPMENT_STATUS, SERVICE_STATUS } from '../utils/constants.js';
import { ValidationError } from '../utils/errors.js';

const VALID_ENTITIES = ['studios', 'equipment', 'services', 'setDesigns'];
const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 20;
const MIN_KEYWORD_LENGTH = 2;

export const globalSearch = async ({ keyword, entities = VALID_ENTITIES, limit = DEFAULT_LIMIT }) => {
  if (typeof keyword !== 'string') throw new ValidationError('Từ khóa tìm kiếm phải là chuỗi ký tự');

  const safeKeyword = keyword.length > 100 ? keyword.substring(0, 100) : keyword;
  const trimmedKeyword = safeKeyword.trim();

  if (trimmedKeyword.length < MIN_KEYWORD_LENGTH) throw new ValidationError('Từ khóa tìm kiếm phải có ít nhất 2 ký tự');

  const escapedKeyword = escapeRegex(trimmedKeyword);
  const safeLimit = Math.min(Math.max(parseInt(limit) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const validEntities = entities.filter(e => VALID_ENTITIES.includes(e));
  
  const searchPromises = [];
  const entityMap = {};

  if (validEntities.includes('studios')) {
    searchPromises.push(Studio.find({ status: STUDIO_STATUS.ACTIVE, $or: [{ name: { $regex: escapedKeyword, $options: 'i' } }, { description: { $regex: escapedKeyword, $options: 'i' } }, { location: { $regex: escapedKeyword, $options: 'i' } }] }).select('name description location basePricePerHour capacity images').limit(safeLimit).lean());
    entityMap.studios = searchPromises.length - 1;
  }

  if (validEntities.includes('equipment')) {
    searchPromises.push(Equipment.find({ isDeleted: false, status: { $ne: EQUIPMENT_STATUS.MAINTENANCE }, $or: [{ name: { $regex: escapedKeyword, $options: 'i' } }, { description: { $regex: escapedKeyword, $options: 'i' } }] }).select('name description pricePerHour availableQty image').limit(safeLimit).lean());
    entityMap.equipment = searchPromises.length - 1;
  }

  if (validEntities.includes('services')) {
    searchPromises.push(Service.find({ status: SERVICE_STATUS.ACTIVE, $or: [{ name: { $regex: escapedKeyword, $options: 'i' } }, { description: { $regex: escapedKeyword, $options: 'i' } }] }).select('name description pricePerUse').limit(safeLimit).lean());
    entityMap.services = searchPromises.length - 1;
  }

  if (validEntities.includes('setDesigns')) {
    searchPromises.push(SetDesign.find({ isActive: true, $or: [{ name: { $regex: escapedKeyword, $options: 'i' } }, { description: { $regex: escapedKeyword, $options: 'i' } }, { category: { $regex: escapedKeyword, $options: 'i' } }] }).select('name description category price images').limit(safeLimit).lean());
    entityMap.setDesigns = searchPromises.length - 1;
  }

  const results = await Promise.all(searchPromises);
  const response = {};
  let totalResults = 0;

  for (const [entity, index] of Object.entries(entityMap)) {
    response[entity] = results[index];
    totalResults += results[index].length;
  }

  for (const entity of VALID_ENTITIES) {
    if (!response[entity]) response[entity] = [];
  }

  return { results: response, totalResults, searchedEntities: validEntities, keyword: trimmedKeyword };
};

export const getSearchSuggestions = async (keyword, limit = 10) => {
  if (typeof keyword !== 'string') throw new ValidationError('Từ khóa tìm kiếm phải là chuỗi ký tự');

  const safeKeyword = keyword.length > 50 ? keyword.substring(0, 50) : keyword;
  const trimmedKeyword = safeKeyword.trim();

  if (trimmedKeyword.length < 1) throw new ValidationError('Từ khóa tìm kiếm không được để trống');

  const escapedKeyword = escapeRegex(trimmedKeyword);
  const safeLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 20);
  
  const [studios, equipment, services, setDesigns] = await Promise.all([
    Studio.find({ status: STUDIO_STATUS.ACTIVE, name: { $regex: escapedKeyword, $options: 'i' } }).select('name').limit(safeLimit).lean(),
    Equipment.find({ isDeleted: false, status: { $ne: EQUIPMENT_STATUS.MAINTENANCE }, name: { $regex: escapedKeyword, $options: 'i' } }).select('name').limit(safeLimit).lean(),
    Service.find({ status: SERVICE_STATUS.ACTIVE, name: { $regex: escapedKeyword, $options: 'i' } }).select('name').limit(safeLimit).lean(),
    SetDesign.find({ isActive: true, name: { $regex: escapedKeyword, $options: 'i' } }).select('name').limit(safeLimit).lean(),
  ]);

  const suggestions = [
    ...studios.map(s => ({ text: s.name, type: 'studio', id: s._id })),
    ...equipment.map(e => ({ text: e.name, type: 'equipment', id: e._id })),
    ...services.map(s => ({ text: s.name, type: 'service', id: s._id })),
    ...setDesigns.map(d => ({ text: d.name, type: 'setDesign', id: d._id }))
  ];

  const lowerKeyword = trimmedKeyword.toLowerCase();
  suggestions.sort((a, b) => {
    const aLower = a.text.toLowerCase();
    const bLower = b.text.toLowerCase();
    
    if (aLower === lowerKeyword && bLower !== lowerKeyword) return -1;
    if (bLower === lowerKeyword && aLower !== lowerKeyword) return 1;
    if (aLower.startsWith(lowerKeyword) && !bLower.startsWith(lowerKeyword)) return -1;
    if (bLower.startsWith(lowerKeyword) && !aLower.startsWith(lowerKeyword)) return 1;
    
    return aLower.localeCompare(bLower);
  });

  return { suggestions: suggestions.slice(0, safeLimit), total: suggestions.length };
};
