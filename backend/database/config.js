require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const shared = {
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'usecase_studio',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  dialect: 'postgres',
  logging: false,
};

module.exports = {
  development: { ...shared },
  test: {
    ...shared,
    database: process.env.DB_NAME_TEST || `${shared.database}_test`,
  },
  production: { ...shared },
};
