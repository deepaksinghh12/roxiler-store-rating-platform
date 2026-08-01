import prisma from '../config/db.js';
import { hashPassword } from '../services/authService.js';
import ApiError from '../utils/ApiError.js';

// Get counts for dashboard
export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);

    res.status(200).json({
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (error) {
    next(error);
  }
};

// Create a User (Admin option)
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, address, role } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ApiError(400, 'Email is already registered');
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        address,
        role: role || 'USER',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        address: true,
        createdAt: true,
      },
    });

    res.status(201).json({
      message: 'User created successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};

// List Users with filtering and sorting
export const listUsers = async (req, res, next) => {
  try {
    const { name, email, role, address, sortBy, sortOrder } = req.query;

    const where = {};
    if (name) {
      where.name = { contains: name, mode: 'insensitive' };
    }
    if (email) {
      where.email = { contains: email, mode: 'insensitive' };
    }
    if (role) {
      where.role = role;
    }
    if (address) {
      where.address = { contains: address, mode: 'insensitive' };
    }

    const orderBy = [];
    if (sortBy === 'name' || sortBy === 'email') {
      orderBy.push({ [sortBy]: sortOrder === 'desc' ? 'desc' : 'asc' });
    } else {
      orderBy.push({ createdAt: 'desc' });
    }

    const users = await prisma.user.findMany({
      where,
      orderBy,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        address: true,
        createdAt: true,
      },
    });

    res.status(200).json(users);
  } catch (error) {
    next(error);
  }
};

// Get single user details
export const getUserDetails = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        address: true,
        createdAt: true,
        stores: {
          select: {
            id: true,
            name: true,
            address: true,
          },
        },
        ratings: {
          select: {
            id: true,
            rating: true,
            comment: true,
            store: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// Create a Store
export const createStore = async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;

    if (!name || !email || !address || !ownerId) {
      throw new ApiError(400, 'Name, email, address, and ownerId are required');
    }

    // Verify owner exists
    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
    });

    if (!owner) {
      throw new ApiError(404, 'Selected store owner user does not exist');
    }

    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(201).json({
      message: 'Store created successfully',
      store,
    });
  } catch (error) {
    next(error);
  }
};

// List Stores
export const listStores = async (req, res, next) => {
  try {
    const { name, address } = req.query;

    const where = {};
    if (name) {
      where.name = { contains: name, mode: 'insensitive' };
    }
    if (address) {
      where.address = { contains: address, mode: 'insensitive' };
    }

    const stores = await prisma.store.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    res.status(200).json(stores);
  } catch (error) {
    next(error);
  }
};
