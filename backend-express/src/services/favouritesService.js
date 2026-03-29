const prisma = require('../db/prisma');
const { AppError } = require('../utils/errors');

async function listProperties() {
  return prisma.property.findMany({
    orderBy: { title: 'asc' },
  });
}

async function getUserFavourites(userId) {
  const favourites = await prisma.favourite.findMany({
    where: { userId },
    include: { property: true },
    orderBy: { createdAt: 'desc' },
  });

  return favourites.map((favourite) => favourite.property);
}

async function addFavourite(userId, propertyId) {
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
  });

  if (!property) {
    throw new AppError(404, 'Property not found');
  }

  try {
    await prisma.favourite.create({
      data: {
        userId,
        propertyId,
      },
    });

    return property;
  } catch (error) {
    if (error?.code === 'P2002') {
      return property;
    }

    throw error;
  }
}

async function removeFavourite(userId, propertyId) {
  const result = await prisma.favourite.deleteMany({
    where: {
      userId,
      propertyId,
    },
  });

  if (result.count === 0) {
    throw new AppError(404, 'Favourite not found');
  }
}

module.exports = {
  listProperties,
  getUserFavourites,
  addFavourite,
  removeFavourite,
};