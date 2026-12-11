import { Sequelize, Options } from 'sequelize';
import dotenv from 'dotenv';

// Explicitly load pg so serverless bundlers (e.g. Vercel) always include it
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pg = require('pg');

dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';
const DATABASE_URL = process.env.DATABASE_URL?.trim();

function stripSslMode(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete('sslmode');
    return parsed.toString();
  } catch {
    return url;
  }
}

const isLocalHost = (host?: string) =>
  !host || host === 'localhost' || host === '127.0.0.1';

const useSsl =
  process.env.DB_SSL === 'true' ||
  (process.env.DB_SSL !== 'false' &&
    (Boolean(DATABASE_URL && !DATABASE_URL.includes('localhost') && !DATABASE_URL.includes('127.0.0.1')) ||
      (NODE_ENV === 'production' && !isLocalHost(process.env.DB_HOST))));

const baseOptions: Options = {
  dialect: 'postgres',
  dialectModule: pg,
  logging: NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: process.env.VERCEL || NODE_ENV === 'production' ? 5 : 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  ...(useSsl && {
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
  }),
};

const sequelize = DATABASE_URL
  ? new Sequelize(stripSslMode(DATABASE_URL), baseOptions)
  : new Sequelize(
      process.env.DB_NAME || 'metalearn_db',
      process.env.DB_USER || 'postgres',
      process.env.DB_PASSWORD || 'password',
      {
        ...baseOptions,
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
      }
    );

export default sequelize;
