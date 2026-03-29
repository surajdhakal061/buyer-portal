const express = require('express');
const { param } = require('express-validator');

const { authenticate } = require('../middleware/authenticate');
const { validateRequest } = require('../middleware/validateRequest');
const {
  getAllProperties,
  getMyFavourites,
  addMyFavourite,
  removeMyFavourite,
} = require('../controllers/favouritesController');

const router = express.Router();

router.use(authenticate);

router.get('/properties', getAllProperties);
router.get('/favourites', getMyFavourites);

router.post(
  '/favourites/:propertyId',
  [
    param('propertyId')
      .isUUID()
      .withMessage('Property ID must be a valid UUID'),
  ],
  validateRequest,
  addMyFavourite
);

router.delete(
  '/favourites/:propertyId',
  [
    param('propertyId')
      .isUUID()
      .withMessage('Property ID must be a valid UUID'),
  ],
  validateRequest,
  removeMyFavourite
);

module.exports = router;