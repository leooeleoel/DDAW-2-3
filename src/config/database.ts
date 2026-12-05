
import type { DataSourceOptions } from 'typeorm';
import { fileURLToPath } from 'node:url';

export function opcionesBD(env = process.env): DataSourceOptions {
  const produccion = env.NODE_ENV === 'production';

  console.log('[DB CONFIG]', {
    produccion,
    databaseUrlExiste: Boolean(env.DATABASE_URL),
    databaseUrlValida: env.DATABASE_URL?.startsWith('postgresql://'),
  });

  return {
    type: 'postgres',

    ...(env.DATABASE_URL
      ? {
          url: env.DATABASE_URL,
          ssl: { rejectUnauthorized: false },
        }
      : {
          host: env.DB_HOST,
          port: Number(env.DB_PORT ?? 5432),
          username: env.DB_USER,
          password: env.DB_PASSWORD,
          database: env.DB_NAME,
        }),

    entities: [
      fileURLToPath(new URL('../**/*.entity.js', import.meta.url)),
    ],

    migrations: [
      fileURLToPath(new URL('../database/migrations/*.js', import.meta.url)),
    ],

    synchronize: false,
    migrationsRun: produccion,
  };
}
