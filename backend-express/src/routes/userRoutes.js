const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const { getMe } = require('../controllers/userController');

const router = express.Router();

router.use(authenticate);

router.get('/me', getMe);

module.exports = router;
