require('dotenv').config();

function stripSslMode(url) {
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete('sslmode');
    return parsed.toString();
  } catch {
    return url;
  }
}

const sslConfig = {
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
};

function buildConfig(defaultDb, isProd = false) {
  const databaseUrl = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  const useSsl =
    process.env.DB_SSL === 'true' ||
    (process.env.DB_SSL !== 'false' &&
      (isProd ||
        Boolean(databaseUrl && !databaseUrl.includes('localhost') && !databaseUrl.includes('127.0.0.1'))));

  if (databaseUrl) {
    return {
      url: stripSslMode(databaseUrl),
      dialect: 'postgres',
      migrationStorageTableName: 'sequelize_meta',
      logging: false,
      ...(useSsl ? sslConfig : {}),
    };
  }

  return {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || defaultDb,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    migrationStorageTableName: 'sequelize_meta',
    logging: false,
    ...(useSsl ? sslConfig : {}),
  };
}

module.exports = {
  development: buildConfig('metalearn_db', false),
  test: buildConfig(`${process.env.DB_NAME || 'metalearn_db'}_test`, false),
  production: buildConfig('metalearn_db', true),
};
