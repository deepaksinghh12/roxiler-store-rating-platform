import prisma from '../config/db.js';

export const getStoresForUser = async (req, res, next) => {
  try {
    const { name, address } = req.query;
    const userId = req.user.id;

    const where = {};
    if (name) {
      where.name = { contains: name, mode: 'insensitive' };
    }
    if (address) {
      where.address = { contains: address, mode: 'insensitive' };
    }

    const stores = await prisma.store.findMany({
      where,
      include: {
        ratings: true,
      },
      orderBy: { name: 'asc' },
    });

    // Format output including average ratings and current user's rating
    const formattedStores = stores.map((store) => {
      const totalRatings = store.ratings.length;
      const sumRatings = store.ratings.reduce((sum, r) => sum + r.rating, 0);
      const averageRating = totalRatings > 0 ? parseFloat((sumRatings / totalRatings).toFixed(1)) : 0;
      
      const userRatingObj = store.ratings.find((r) => r.userId === userId);
      const myRating = userRatingObj ? userRatingObj.rating : null;
      const myRatingId = userRatingObj ? userRatingObj.id : null;
      const myComment = userRatingObj ? userRatingObj.comment : '';

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating,
        totalRatingsCount: totalRatings,
        myRating,
        myRatingId,
        myComment,
      };
    });

    res.status(200).json(formattedStores);
  } catch (error) {
    next(error);
  }
};
