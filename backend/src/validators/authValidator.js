import ApiError from '../utils/ApiError.js';

export const validateRegister = (req, res, next) => {
  const { name, email, password, address, role } = req.body;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return next(new ApiError(400, 'Invalid email address'));
  }

  if (!name || name.length < 20 || name.length > 60) {
    return next(new ApiError(400, 'Name must be between 20 and 60 characters long'));
  }

  if (!address || address.length > 400) {
    return next(new ApiError(400, 'Address must not exceed 400 characters'));
  }

  // Password validation: 8-16 chars, 1 uppercase, 1 special character
  if (!password || password.length < 8 || password.length > 16) {
    return next(new ApiError(400, 'Password must be between 8 and 16 characters long'));
  }

  if (!/[A-Z]/.test(password)) {
    return next(new ApiError(400, 'Password must contain at least one uppercase letter'));
  }

  // Any non-alphanumeric or underscore character acts as a special character
  if (!/[^A-Za-z0-9]/.test(password)) {
    return next(new ApiError(400, 'Password must contain at least one special character'));
  }

  if (role && !['ADMIN', 'USER', 'OWNER'].includes(role)) {
    return next(new ApiError(400, 'Invalid role selected'));
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ApiError(400, 'Email and password are required'));
  }

  next();
};

export const validateChangePassword = (req, res, next) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return next(new ApiError(400, 'Old password and new password are required'));
  }

  if (newPassword.length < 8 || newPassword.length > 16) {
    return next(new ApiError(400, 'New password must be between 8 and 16 characters long'));
  }

  if (!/[A-Z]/.test(newPassword)) {
    return next(new ApiError(400, 'New password must contain at least one uppercase letter'));
  }

  if (!/[^A-Za-z0-9]/.test(newPassword)) {
    return next(new ApiError(400, 'New password must contain at least one special character'));
  }

  next();
};
