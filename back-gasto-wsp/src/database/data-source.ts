import { DataSource } from 'typeorm';
import { envSchema } from '../config/env.schema.js';
import { databaseOptions } from './database.options.js';

const env = envSchema
  .pick({
    DB_HOST: true,
    DB_PORT: true,
    DB_USERNAME: true,
    DB_PASSWORD: true,
    DB_DATABASE: true,
  })
  .parse(process.env);

export default new DataSource({
  ...databaseOptions(env),
  migrations: [`${import.meta.dirname}/migrations/*.js`],
  migrationsTransactionMode: 'each',
});
