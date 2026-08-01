import prisma from '../config/db.js';
import ApiError from '../utils/ApiError.js';

// Submit a new rating
export const submitRating = async (req, res, next) => {
  try {
    const { storeId, rating, comment } = req.body;
    const userId = req.user.id;

    if (!storeId || !rating) {
      throw new ApiError(400, 'Store ID and rating are required');
    }

    const numRating = parseInt(rating, 10);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      throw new ApiError(400, 'Rating must be an integer between 1 and 5');
    }

    // Verify store exists
    const store = await prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      throw new ApiError(404, 'Store not found');
    }

    // Check if user has already rated this store
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId,
        },
      },
    });

    if (existingRating) {
      throw new ApiError(400, 'You have already rated this store. Please update your existing rating instead.');
    }

    const newRating = await prisma.rating.create({
      data: {
        rating: numRating,
        comment: comment || null,
        userId,
        storeId,
      },
    });

    res.status(201).json({
      message: 'Rating submitted successfully',
      rating: newRating,
    });
  } catch (error) {
    next(error);
  }
};

// Update an existing rating by storeId
export const updateRating = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    if (!rating) {
      throw new ApiError(400, 'Rating is required');
    }

    const numRating = parseInt(rating, 10);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      throw new ApiError(400, 'Rating must be an integer between 1 and 5');
    }

    // Check if rating exists
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId,
        },
      },
    });

    if (!existingRating) {
      throw new ApiError(404, 'Rating not found. Please submit a new rating first.');
    }

    const updated = await prisma.rating.update({
      where: {
        id: existingRating.id,
      },
      data: {
        rating: numRating,
        comment: comment !== undefined ? comment : existingRating.comment,
      },
    });

    res.status(200).json({
      message: 'Rating updated successfully',
      rating: updated,
    });
  } catch (error) {
    next(error);
  }
};
