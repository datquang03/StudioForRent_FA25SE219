// #region Imports
import asyncHandler from 'express-async-handler';
import {
  getAllStaff,
  getStaffById,
  toggleStaffActive,
} from '../services/user.service.js';
// #endregion



// #region Staff Management
export const getStaffList = asyncHandler(async (req, res) => {
  const { page, limit, position, isActive, search } = req.query;

  const result = await getAllStaff({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 10,
    position,
    isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
    search,
  });

  res.status(200).json({
    success: true,
    message: 'Lấy danh sách staff thành công!',
    data: result,
  });
});

export const getStaff = asyncHandler(async (req, res) => {
  const user = await getStaffById(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Lấy thông tin staff thành công!',
    data: user,
  });
});

export const deactivateStaff = asyncHandler(async (req, res) => {
  const user = await toggleStaffActive(req.params.id, false);

  res.status(200).json({
    success: true,
    message: 'Vô hiệu hóa staff thành công!',
    data: user,
  });
});

export const activateStaff = asyncHandler(async (req, res) => {
  const user = await toggleStaffActive(req.params.id, true);

  res.status(200).json({
    success: true,
    message: 'Kích hoạt staff thành công!',
    data: user,
  });
});
// #endregion
