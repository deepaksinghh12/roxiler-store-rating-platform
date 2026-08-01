import express from 'express';
import { register, login, changePassword } from '../controllers/authController.js';
import { validateRegister, validateLogin, validateChangePassword } from '../validators/authValidator.js';
import { auth, authorize } from '../middleware/auth.js';
import {
  getDashboardStats,
  createUser,
  listUsers,
  getUserDetails,
  createStore,
  listStores,
} from '../controllers/adminController.js';
import { getStoresForUser } from '../controllers/storeController.js';
import { submitRating, updateRating } from '../controllers/ratingController.js';
import { getOwnerDashboard } from '../controllers/ownerController.js';

const router = express.Router();

// Root status route
router.get('/status', (req, res) => {
  res.json({ status: 'OK', message: 'Store Rating API is active' });
});

// Authentication routes
router.post('/auth/register', validateRegister, register);
router.post('/auth/login', validateLogin, login);
router.post('/auth/change-password', auth, validateChangePassword, changePassword);

// Store & Rating routes (accessible to authenticated users)
router.get('/stores', auth, getStoresForUser);
router.post('/ratings', auth, submitRating);
router.put('/ratings/:storeId', auth, updateRating);

// Owner Routes
router.get('/owner/dashboard', auth, authorize('OWNER'), getOwnerDashboard);

// Admin Routes (all protected by auth and ADMIN role)
router.get('/admin/dashboard', auth, authorize('ADMIN'), getDashboardStats);
router.post('/admin/users', auth, authorize('ADMIN'), validateRegister, createUser);
router.get('/admin/users', auth, authorize('ADMIN'), listUsers);
router.get('/admin/users/:id', auth, authorize('ADMIN'), getUserDetails);
router.post('/admin/stores', auth, authorize('ADMIN'), createStore);
router.get('/admin/stores', auth, authorize('ADMIN'), listStores);

export default router;
