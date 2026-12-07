import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateInitialSchema1795305600000 implements MigrationInterface {
  name = 'CreateInitialSchema1795305600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`users\` (
        \`id\` int UNSIGNED NOT NULL AUTO_INCREMENT,
        \`name\` varchar(120) NOT NULL,
        \`phone\` varchar(20) NOT NULL,
        \`email\` varchar(191) NULL,
        \`password\` varchar(255) NULL,
        \`is_active\` tinyint NOT NULL DEFAULT 1,
        \`created_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updated_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        \`deleted_at\` datetime(3) NULL,
        UNIQUE INDEX \`users_phone_unique\` (\`phone\`),
        UNIQUE INDEX \`users_email_unique\` (\`email\`),
        PRIMARY KEY (\`id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`accounts\` (
        \`id\` int UNSIGNED NOT NULL AUTO_INCREMENT,
        \`user_id\` int UNSIGNED NOT NULL,
        \`name\` varchar(100) NOT NULL,
        \`type\` enum('wallet', 'bank', 'cash') NOT NULL,
        \`initial_balance\` int NOT NULL DEFAULT 0,
        \`is_active\` tinyint NOT NULL DEFAULT 1,
        \`created_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updated_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        \`deleted_at\` datetime(3) NULL,
        INDEX \`accounts_user_id_name_idx\` (\`user_id\`, \`name\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`accounts_user_id_foreign\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`categories\` (
        \`id\` int UNSIGNED NOT NULL AUTO_INCREMENT,
        \`user_id\` int UNSIGNED NOT NULL,
        \`name\` varchar(100) NOT NULL,
        \`type\` enum('income', 'expense') NOT NULL,
        \`created_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updated_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        \`deleted_at\` datetime(3) NULL,
        INDEX \`categories_user_id_type_name_idx\` (\`user_id\`, \`type\`, \`name\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`categories_user_id_foreign\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE \`transactions\` (
        \`id\` int UNSIGNED NOT NULL AUTO_INCREMENT,
        \`user_id\` int UNSIGNED NOT NULL,
        \`type\` enum('income', 'expense', 'transfer') NOT NULL,
        \`amount\` int UNSIGNED NOT NULL,
        \`account_id\` int UNSIGNED NOT NULL,
        \`destination_account_id\` int UNSIGNED NULL,
        \`category_id\` int UNSIGNED NULL,
        \`description\` varchar(255) NULL,
        \`occurred_at\` datetime(3) NOT NULL,
        \`created_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updated_at\` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
        \`deleted_at\` datetime(3) NULL,
        INDEX \`transactions_user_id_occurred_at_idx\` (\`user_id\`, \`occurred_at\`),
        PRIMARY KEY (\`id\`),
        CONSTRAINT \`transactions_user_id_foreign\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT \`transactions_account_id_foreign\` FOREIGN KEY (\`account_id\`) REFERENCES \`accounts\` (\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT \`transactions_destination_account_id_foreign\` FOREIGN KEY (\`destination_account_id\`) REFERENCES \`accounts\` (\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION,
        CONSTRAINT \`transactions_category_id_foreign\` FOREIGN KEY (\`category_id\`) REFERENCES \`categories\` (\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE `transactions`');
    await queryRunner.query('DROP TABLE `categories`');
    await queryRunner.query('DROP TABLE `accounts`');
    await queryRunner.query('DROP TABLE `users`');
  }
}
