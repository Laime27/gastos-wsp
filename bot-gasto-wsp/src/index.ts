import pino from "pino";
import { createHttpBotApi } from "./api/HttpBotApi.js";
import { geminiKeys, geminiModels, loadEnv, type Env } from "./config/env.js";
import { createMessageHandler } from "./core/MessageHandler.js";
import { SessionMemory } from "./core/SessionMemory.js";
import { startStatusServer } from "./http/statusServer.js";
import { FailoverIntentParser } from "./intent/FailoverIntentParser.js";
import { GeminiIntentParser } from "./intent/GeminiIntentParser.js";
import { WhatsAppBot } from "./whatsapp/WhatsAppBot.js";

const readEnv = (): Env => {
  try {
    return loadEnv();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
};

const env = readEnv();
process.env.TZ = env.BOT_TIMEZONE;

const logger = pino({ level: env.LOG_LEVEL });

const keys = geminiKeys(env);
const models = geminiModels(env);
const geminiParsers = models.flatMap((model) =>
  keys.map((key, index) => ({ label: `${model} (key #${index + 1})`, parser: new GeminiIntentParser(key, model) })),
);
const describeError = (error: unknown) =>
  String(error instanceof Error ? error.message : error).replace(/AIza[\w-]+/g, "AIza***").slice(0, 160);
const parser =
  geminiParsers.length > 0
    ? new FailoverIntentParser(
        geminiParsers.map((item) => item.parser),
        Date.now,
        (index, error) =>
          console.warn(`⚠️ Gemini falló con ${geminiParsers[index]?.label}: ${describeError(error)}`),
      )
    : null;
console.log(
  parser
    ? `🤖 Gemini listo: ${models.join(", ")} con ${keys.length} ${keys.length === 1 ? "key" : "keys"}`
    : "⚠️ Sin GEMINI_API_KEYS: el bot solo entiende comandos y el formato simple.",
);

const handleMessage = createMessageHandler({
  api: createHttpBotApi(env.API_URL, env.BOT_API_KEY),
  parser,
  memory: new SessionMemory(),
  replyUnregistered: env.REPLY_UNREGISTERED,
  countryCode: env.DEFAULT_COUNTRY_CODE,
  onError: (error) => logger.error({ err: error }, "Error atendiendo un mensaje"),
  onIgnored: (phone, reason) => console.warn(`🙈 Mensaje de ${phone} ignorado: ${reason}`),
});

const bot = new WhatsAppBot({
  authDir: env.AUTH_DIR,
  selfChat: env.SELF_CHAT,
  allowedPhones: env.ALLOWED_PHONES,
  logger,
  handleMessage,
});

startStatusServer(bot, env.BOT_API_KEY, env.BOT_HTTP_HOST, env.BOT_HTTP_PORT);
await bot.start();
