const { verifyAccessToken } = require('../services/tokenService');
const { AppError } = require('../utils/errors');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'Missing or invalid Authorization header'));
  }

  const token = authHeader.substring(7);

  try {
    const payload = verifyAccessToken(token);
    if (payload.tokenType !== 'access') {
      return next(new AppError(401, 'Invalid access token'));
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };

    return next();
  } catch (error) {
    return next(new AppError(401, 'Access token is invalid or expired'));
  }
}

module.exports = { authenticate };
