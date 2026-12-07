import mysql from 'mysql2/promise';

const database = process.env.DB_DATABASE;

if (!database || !/^[\w$]+$/.test(database)) {
  console.error('DB_DATABASE no está definido en .env o tiene caracteres no válidos');
  process.exit(1);
}

try {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD ?? '',
  });
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await connection.end();
  console.log(`Base de datos "${database}" lista`);
} catch (error) {
  console.error(`No se pudo crear la base de datos: ${error.message}`);
  process.exit(1);
}
