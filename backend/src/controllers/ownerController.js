import prisma from '../config/db.js';

export const getOwnerDashboard = async (req, res, next) => {
  try {
    const ownerId = req.user.id;

    const stores = await prisma.store.findMany({
      where: { ownerId },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    let allRatings = [];
    stores.forEach((store) => {
      const storeRatings = store.ratings.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        userName: r.user.name,
        userEmail: r.user.email,
        storeName: store.name,
        createdAt: r.createdAt,
      }));
      allRatings = [...allRatings, ...storeRatings];
    });

    allRatings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const totalRatingsCount = allRatings.length;
    const sumRatings = allRatings.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRatingsCount > 0 ? parseFloat((sumRatings / totalRatingsCount).toFixed(1)) : 0;

    res.status(200).json({
      averageRating,
      totalRatingsCount,
      ratings: allRatings,
    });
  } catch (error) {
    next(error);
  }
};
