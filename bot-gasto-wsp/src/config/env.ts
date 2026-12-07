import { z } from "zod";

const booleanFlag = z
  .enum(["true", "false"])
  .default("false")
  .transform((value) => value === "true");

const commaList = (clean: (value: string) => string) =>
  z
    .string()
    .default("")
    .transform((value) => value.split(",").map(clean).filter(Boolean));

const phoneList = commaList((phone) => phone.replace(/\D/g, ""));
const keyList = commaList((key) => key.trim());

export const envSchema = z.object({
  API_URL: z.url().default("http://localhost:3000/api"),
  BOT_API_KEY: z
    .string("Falta BOT_API_KEY: copia la misma clave que pusiste en el .env del backend")
    .min(32, "BOT_API_KEY debe tener al menos 32 caracteres, igual que en el backend"),
  GEMINI_API_KEY: keyList,
  GEMINI_API_KEYS: keyList,
  GEMINI_MODEL: keyList,
  GEMINI_MODELS: keyList,
  BOT_TIMEZONE: z.string().min(1).default("America/Lima"),
  DEFAULT_COUNTRY_CODE: z
    .string()
    .regex(/^\d{0,4}$/, "DEFAULT_COUNTRY_CODE debe ser solo números, ej. 51")
    .default("51"),
  AUTH_DIR: z.string().min(1).default("auth_info"),
  ALLOWED_PHONES: phoneList,
  SELF_CHAT: booleanFlag,
  REPLY_UNREGISTERED: booleanFlag,
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("warn"),
  BOT_HTTP_HOST: z.string().min(1).default("127.0.0.1"),
  BOT_HTTP_PORT: z.coerce.number().int().positive().default(3001),
});

export type Env = z.infer<typeof envSchema>;

export const DEFAULT_GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

export const geminiKeys = (env: Env) => [...new Set([...env.GEMINI_API_KEYS, ...env.GEMINI_API_KEY])];

export const geminiModels = (env: Env) => {
  const models = [...new Set([...env.GEMINI_MODELS, ...env.GEMINI_MODEL])];
  return models.length > 0 ? models : DEFAULT_GEMINI_MODELS;
};

export const loadEnv = (source: NodeJS.ProcessEnv = process.env): Env => {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const details = result.error.issues.map((issue) => `- ${issue.path.join(".")}: ${issue.message}`).join("\n");
    throw new Error(`Configuración inválida en .env:\n${details}`);
  }
  return result.data;
};
