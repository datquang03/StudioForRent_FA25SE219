// Set Design Categories
export const SET_DESIGN_CATEGORIES = [
  'wedding',
  'portrait',
  'corporate',
  'event',
  'family',
  'graduation',
  'other'
];

// #region Response Messages
export const AUTH_MESSAGES = {
  LOGIN_SUCCESS: "Đăng nhập thành công!",
  INVALID_CREDENTIALS: "Tên đăng nhập hoặc mật khẩu không chính xác!",
  USER_NOT_FOUND: "Người dùng không tồn tại!",
  UNAUTHORIZED: "Không có quyền truy cập!",
  TOKEN_INVALID: "Token không hợp lệ!",
  TOKEN_MISSING: "Không có token, từ chối truy cập!",
  ACCOUNT_INACTIVE: "Tài khoản đã bị vô hiệu hóa!",
  INVALID_REFRESH_TOKEN: "Refresh token không hợp lệ hoặc đã hết hạn!",
  LOGOUT_SUCCESS: "Đăng xuất thành công!",
};

export const VALIDATION_MESSAGES = {
  REQUIRED_USERNAME: "Vui lòng điền tên đăng nhập!",
  REQUIRED_PASSWORD: "Vui lòng điền mật khẩu!",
  REQUIRED_FULLNAME: "Vui lòng điền họ tên!",
  INVALID_DATA: "Thông tin không hợp lệ!",
  MISSING_FIELDS: "Vui lòng điền đầy đủ thông tin!",
};

export const RATE_LIMIT_MESSAGES = {
  AUTH_LIMIT: "Quá nhiều yêu cầu từ IP này. Vui lòng thử lại sau 15 phút!",
  LOGIN_LIMIT: "Quá nhiều lần đăng nhập thất bại. Tài khoản tạm thời bị khóa 15 phút!",
  ADMIN_LIMIT: "Quá nhiều yêu cầu admin. Vui lòng thử lại sau!",
  GENERAL_LIMIT: "Quá nhiều yêu cầu. Vui lòng thử lại sau!",
};

export const USER_MESSAGES = {
  USER_NOT_FOUND: "Người dùng không tồn tại!",
  UPDATE_SUCCESS: "Cập nhật thông tin thành công!",
  DELETE_SUCCESS: "Xóa tài khoản thành công!",
};
// #endregion

// #region Enums

// User & Authentication
export const USER_ROLES = {
  STAFF: "staff",
  ADMIN: "admin",
};

export const STAFF_POSITIONS = {
  STAFF: "staff",
  ADMIN: "admin",
};

// Studio & Resources
export const STUDIO_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  MAINTENANCE: "maintenance",
};

export const EQUIPMENT_STATUS = {
  AVAILABLE: "available",
  IN_USE: "in_use",
  MAINTENANCE: "maintenance",
};

export const SERVICE_STATUS = {
  ACTIVE: "active",
  INACTIVE: "inactive",
};

// #endregion

// #region Time Constants
export const TIME_CONSTANTS = {
  JWT_EXPIRY: "1d",
  REFRESH_TOKEN_EXPIRY: "7d",
  REFRESH_TOKEN_EXPIRY_DAYS: 7,
  DEFAULT_TIMEZONE_OFFSET: 7,
  DEFAULT_TIMEZONE: "Asia/Ho_Chi_Minh",
  DEFAULT_LOCALE: "vi-VN",
};
// #endregion

// #region Rate Limit Configuration
export const RATE_LIMIT_CONFIG = {
  AUTH_WINDOW_MS: 15 * 60 * 1000,
  AUTH_MAX_REQUESTS: 5,
  LOGIN_WINDOW_MS: 15 * 60 * 1000,
  LOGIN_MAX_REQUESTS: 10,
  ADMIN_WINDOW_MS: 15 * 60 * 1000,
  ADMIN_MAX_REQUESTS: 50,
  GENERAL_WINDOW_MS: 15 * 60 * 1000,
  GENERAL_MAX_REQUESTS: 100,
  UPLOAD_WINDOW_MS: 60 * 60 * 1000,
  UPLOAD_MAX_REQUESTS: 20,
};
// #endregion

// #region Regex Patterns
export const REGEX_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/,
  PHONE: /^[0-9]{10,11}$/,
};
// #endregion
