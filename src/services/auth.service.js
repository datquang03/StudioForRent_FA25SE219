import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User, StaffProfile, RefreshToken } from '../models/index.js';
import { AUTH_MESSAGES, USER_ROLES, TIME_CONSTANTS } from '../utils/constants.js';
import { NotFoundError, UnauthorizedError } from '../utils/errors.js';

export const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, { expiresIn: TIME_CONSTANTS.JWT_EXPIRY });
};

export const generateRefreshToken = () => crypto.randomBytes(40).toString('hex');

export const generateRandomPassword = () => crypto.randomBytes(8).toString('hex');

export const createRefreshToken = async (userId, ipAddress) => {
  const token = generateRefreshToken();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + TIME_CONSTANTS.REFRESH_TOKEN_EXPIRY_DAYS);
  await RefreshToken.create({ userId, token, expiresAt, createdByIp: ipAddress });
  return token;
};

export const verifyRefreshToken = async (token) => {
  const refreshToken = await RefreshToken.findOne({ token }).populate('userId');
  if (!refreshToken || !refreshToken.isActive) throw new Error(AUTH_MESSAGES.INVALID_REFRESH_TOKEN);
  return refreshToken;
};

export const revokeRefreshToken = async (token, ipAddress) => {
  const refreshToken = await RefreshToken.findOne({ token });
  if (!refreshToken || !refreshToken.isActive) throw new Error(AUTH_MESSAGES.INVALID_REFRESH_TOKEN);
  refreshToken.revoke(ipAddress);
  await refreshToken.save();
};

const hashPassword = async (password) => bcrypt.hash(password, await bcrypt.genSalt(10));
const comparePassword = async (plainPassword, hashedPassword) => bcrypt.compare(plainPassword, hashedPassword);

export const login = async (data, ipAddress) => {
  const { username, password } = data;
  const user = await User.findOne({ $or: [{ username }, { email: username }] });

  if (!user) throw new Error(AUTH_MESSAGES.INVALID_CREDENTIALS);
  if (!user.isActive) throw new Error(AUTH_MESSAGES.ACCOUNT_INACTIVE);

  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) throw new Error(AUTH_MESSAGES.INVALID_CREDENTIALS);

  const accessToken = generateToken(user._id, user.role);
  const refreshToken = await createRefreshToken(user._id, ipAddress);
  const userObject = user.toObject();
  delete userObject.passwordHash;

  return { user: userObject, accessToken, refreshToken };
};

export const refreshAccessToken = async (token, ipAddress) => {
  const refreshToken = await verifyRefreshToken(token);
  const { userId } = refreshToken;

  const accessToken = generateToken(userId._id, userId.role);
  const newRefreshToken = await createRefreshToken(userId._id, ipAddress);

  refreshToken.revokedAt = new Date();
  refreshToken.revokedByIp = ipAddress;
  refreshToken.replacedByToken = newRefreshToken;
  await refreshToken.save();

  return { accessToken, refreshToken: newRefreshToken };
};

export const logout = async (token, ipAddress) => {
  await revokeRefreshToken(token, ipAddress);
};

export const createStaffAccount = async (data) => {
  const { username, email, fullName, phone, position } = data;

  if (await User.findOne({ email })) throw new Error(AUTH_MESSAGES.EMAIL_EXISTS);
  if (await User.findOne({ username })) throw new Error(AUTH_MESSAGES.USERNAME_EXISTS);

  const autoPassword = generateRandomPassword();
  const passwordHash = await hashPassword(autoPassword);
  
  const user = await User.create({ username, email, phone, passwordHash, role: USER_ROLES.STAFF, fullName, isVerified: true, isActive: true });
  await StaffProfile.create({ userId: user._id, position: position || 'staff', hireDate: new Date(), isActive: true });

  const userObject = user.toObject();
  delete userObject.passwordHash;
  return { ...userObject, generatedPassword: autoPassword };
};

export const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await User.findById(userId);
  if (!user) throw new NotFoundError('Người dùng không tồn tại!');

  if (!(await comparePassword(oldPassword, user.passwordHash))) throw new UnauthorizedError('Mật khẩu cũ không đúng!');

  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  return { message: 'Đổi mật khẩu thành công!' };
};
