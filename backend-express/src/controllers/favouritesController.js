const {
  listProperties,
  getUserFavourites,
  addFavourite,
  removeFavourite,
} = require('../services/favouritesService');

async function getAllProperties(req, res, next) {
  try {
    const properties = await listProperties();
    return res.json({ properties });
  } catch (error) {
    return next(error);
  }
}

async function getMyFavourites(req, res, next) {
  try {
    const favourites = await getUserFavourites(req.user.id);
    return res.json({ favourites });
  } catch (error) {
    return next(error);
  }
}

async function addMyFavourite(req, res, next) {
  try {
    const { propertyId } = req.params;
    const property = await addFavourite(req.user.id, propertyId);

    return res.status(201).json({
      message: 'Property added to favourites',
      property,
    });
  } catch (error) {
    return next(error);
  }
}

async function removeMyFavourite(req, res, next) {
  try {
    const { propertyId } = req.params;
    await removeFavourite(req.user.id, propertyId);

    return res.json({
      message: 'Property removed from favourites',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllProperties,
  getMyFavourites,
  addMyFavourite,
  removeMyFavourite,
};