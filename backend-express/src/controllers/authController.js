const { AppError } = require('../utils/errors');
const {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutByRefreshToken,
} = require('../services/authService');

async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      message: 'Registration successful',
      user,
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await loginUser(req.body);

    return res.status(200).json({
      message: 'Login successful',
      user,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    return next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;

    const { accessToken, refreshToken: newRefreshToken, user } = await refreshAccessToken(refreshToken);

    return res.status(200).json({
      message: 'Token refreshed',
      user,
      accessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    return next(error instanceof Error ? error : new AppError(401, 'Refresh token failed'));
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;

    await logoutByRefreshToken(refreshToken);

    return res.status(200).json({
      message: 'Logged out successfully',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
};