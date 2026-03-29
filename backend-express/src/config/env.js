const dotenv = require('dotenv');

dotenv.config();

const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/techkraft_db',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET || 'fdlkshdskljfhdlskhfdslikhflkdshf',
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || 'dfjhdjlkshfdsjkhfkdjhfdkjshsdjhgkjs',
  accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
  refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
};

module.exports = { env };
