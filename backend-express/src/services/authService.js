const bcrypt = require('bcryptjs');
const prisma = require('../db/prisma');

const {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  hashRefreshToken,
} = require('./tokenService');

const { AppError } = require('../utils/errors');

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function registerUser({ name, email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AppError(409, 'A user with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name: name,
      email: normalizedEmail,
      passwordHash: passwordHash,
      role: 'buyer',
    },
  });

  return sanitizeUser(user);
}

async function loginUser({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new AppError(401, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AppError(401, 'Invalid email or password');
  }

  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  const tokenHash = hashRefreshToken(refreshToken);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
    },
  });

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
}

async function refreshAccessToken(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new AppError(401, 'Refresh token is required');
  }

  const payload = verifyRefreshToken(rawRefreshToken);

  if (payload.tokenType !== 'refresh') {
    throw new AppError(401, 'Invalid refresh token');
  }

  const tokenHash = hashRefreshToken(rawRefreshToken);

  const tokenRecord = await prisma.refreshToken.findFirst({
    where: { tokenHash },
  });

  if (!tokenRecord) {
    throw new AppError(401, 'Refresh token is invalid or revoked');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
  });

  if (!user) {
    throw new AppError(401, 'User not found');
  }

  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  const newTokenHash = hashRefreshToken(refreshToken);

  // Delete old refresh token and create new one (token rotation)
  await prisma.refreshToken.deleteMany({
    where: { userId: user.id },
  });

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: newTokenHash,
    },
  });

  return {
    accessToken,
    refreshToken,
    user: sanitizeUser(user),
  };
}

async function logoutByRefreshToken(rawRefreshToken) {
  if (!rawRefreshToken) {
    return;
  }

  const tokenHash = hashRefreshToken(rawRefreshToken);

  await prisma.refreshToken.deleteMany({
    where: { tokenHash },
  });
}

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutByRefreshToken,
};