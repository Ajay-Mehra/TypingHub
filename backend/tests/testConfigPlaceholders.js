// config.js throws when a required setting is missing, which is the case when
// tests run from the repo root (CI) with no backend/.env. Placeholders are set
// only for missing keys; no database or service is ever contacted with them.
const PLACEHOLDER_CONFIG = {
  PORT: '0',
  MONGO_URI: 'mongodb://127.0.0.1:1/never-used',
  ACCESS_TOKEN_SECRET: 'test-access-secret',
  REFRESH_TOKEN_SECRET: 'test-refresh-secret',
  JWT_SECRET: 'test-jwt-secret',
  DEFAULT_ADMIN_EMAIL: 'owner@test.local',
  DEFAULT_ADMIN_PASSWORD: 'unused',
  FRONTEND_URL: 'https://typinghub.in'
};

for (const [key, value] of Object.entries(PLACEHOLDER_CONFIG)) {
  if (!process.env[key]) process.env[key] = value;
}

module.exports = { PLACEHOLDER_CONFIG };
