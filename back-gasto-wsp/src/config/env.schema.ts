import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DB_HOST: z.string().min(1).default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().default(''),
  DB_DATABASE: z.string().min(1),
  JWT_SECRET: z
    .string()
    .refine(
      (value) => Buffer.byteLength(value) >= 32,
      'JWT_SECRET must be at least 32 bytes',
    ),
  JWT_TTL: z.string().min(1).default('1d'),
  BOT_API_KEY: z
    .string()
    .min(32, 'BOT_API_KEY must be at least 32 characters')
    .optional(),
  BOT_URL: z.url().default('http://127.0.0.1:3001'),
  BOT_ADMIN_PHONES: z.string().default(''),
});

export type Env = z.infer<typeof envSchema>;
