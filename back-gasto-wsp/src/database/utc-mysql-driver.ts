import mysql, { type PoolConnection, type PoolOptions } from 'mysql2';

export const utcMysqlDriver: typeof mysql = Object.assign(
  Object.create(mysql),
  {
    createPool(options: PoolOptions) {
      const pool = mysql.createPool(options);
      pool.on('connection', (connection: PoolConnection) => {
        connection.query("SET time_zone = '+00:00'", (error) => {
          if (error) connection.destroy();
        });
      });
      return pool;
    },
  },
);
