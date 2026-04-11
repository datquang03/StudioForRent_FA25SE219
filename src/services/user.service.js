import { User, StaffProfile } from '../models/index.js';
import { USER_MESSAGES } from '../utils/constants.js';
import { NotFoundError } from '../utils/errors.js';
import { escapeRegex } from '../utils/helpers.js';

export const getAllStaff = async ({ page = 1, limit = 10, position, isActive, search }) => {
  const safePage = Math.max(parseInt(page) || 1, 1);
  const safeLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  const safeSearch = search && search.length > 100 ? search.substring(0, 100) : search;

  const query = { role: { $in: ['staff', 'admin'] } };
  if (isActive !== undefined) { query.isActive = isActive; }
  if (safeSearch) {
    const escapedSearch = escapeRegex(safeSearch);
    query.$or = [{ username: { $regex: escapedSearch, $options: 'i' } }, { email: { $regex: escapedSearch, $options: 'i' } }, { fullName: { $regex: escapedSearch, $options: 'i' } }];
  }

  const skip = (safePage - 1) * safeLimit;

  const [users, total] = await Promise.all([
    User.find(query).select('-passwordHash').sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    User.countDocuments(query),
  ]);

  const userIds = users.map(u => u._id);
  const staffProfiles = await StaffProfile.find({ userId: { $in: userIds } });

  let filteredUsers = users;
  if (position) {
    const filteredProfileIds = staffProfiles.filter(p => p.position === position).map(p => p.userId.toString());
    filteredUsers = users.filter(u => filteredProfileIds.includes(u._id.toString()));
  }

  const usersWithProfiles = filteredUsers.map(user => {
    const profile = staffProfiles.find(p => p.userId.toString() === user._id.toString());
    return { ...user, profile };
  });

  return {
    users: usersWithProfiles,
    total: position ? filteredUsers.length : total,
    page: safePage,
    pages: Math.ceil((position ? filteredUsers.length : total) / safeLimit),
  };
};

export const getStaffById = async (userId) => {
  const user = await User.findById(userId).select('-passwordHash');
  if (!user || !['staff', 'admin'].includes(user.role)) throw new NotFoundError(USER_MESSAGES.USER_NOT_FOUND);

  const staffProfile = await StaffProfile.findOne({ userId });
  return { ...user.toObject(), profile: staffProfile };
};

export const updateStaffProfile = async (userId, updateData) => {
  const allowedUserFields = ['fullName', 'phone', 'avatar'];
  const allowedProfileFields = ['position'];

  const userUpdateData = {};
  allowedUserFields.forEach((field) => { if (updateData[field] !== undefined) userUpdateData[field] = updateData[field]; });

  const profileUpdateData = {};
  allowedProfileFields.forEach((field) => { if (updateData[field] !== undefined) profileUpdateData[field] = updateData[field]; });

  const user = await User.findByIdAndUpdate(userId, { $set: userUpdateData }, { new: true, runValidators: true }).select('-passwordHash');
  if (!user) throw new NotFoundError(USER_MESSAGES.USER_NOT_FOUND);

  if (Object.keys(profileUpdateData).length > 0) {
    await StaffProfile.findOneAndUpdate({ userId }, { $set: profileUpdateData }, { new: true, runValidators: true });
  }

  return user;
};

export const toggleStaffActive = async (userId, isActive) => {
  const user = await User.findByIdAndUpdate(userId, { $set: { isActive } }, { new: true }).select('-passwordHash');
  if (!user || !['staff', 'admin'].includes(user.role)) throw new NotFoundError(USER_MESSAGES.USER_NOT_FOUND);

  await StaffProfile.findOneAndUpdate({ userId }, { $set: { isActive } }, { new: true });
  return user;
};
