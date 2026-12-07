import type { DataSourceOptions } from 'typeorm';
import { Account } from '../accounts/account.entity.js';
import { Category } from '../categories/category.entity.js';
import type { Env } from '../config/env.schema.js';
import { Transaction } from '../transactions/transaction.entity.js';
import { User } from '../users/user.entity.js';
import { utcMysqlDriver } from './utc-mysql-driver.js';

export const entities = [User, Account, Category, Transaction];

export function databaseOptions(
  env: Pick<
    Env,
    'DB_HOST' | 'DB_PORT' | 'DB_USERNAME' | 'DB_PASSWORD' | 'DB_DATABASE'
  >,
): DataSourceOptions {
  return {
    type: 'mysql',
    driver: utcMysqlDriver,
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_DATABASE,
    charset: 'utf8mb4_unicode_ci',
    timezone: 'Z',
    entities,
    synchronize: false,
  };
}
