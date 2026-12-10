import { Sequelize } from 'sequelize';
import { readConfig } from './env.js';

const config = readConfig();

export const sequelize = new Sequelize(config.databaseUrl, {
  dialect: 'postgres',
  logging: false,
  dialectOptions: {
    ssl: config.databaseSsl ? { require: true, rejectUnauthorized: false } : false
  },
  define: { underscored: true, freezeTableName: true },
  pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
  retry: { max: 2 }
});
