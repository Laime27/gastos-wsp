import { apiErrorCode, apiErrorMessage, isConnectionError } from "../api/apiErrors.js";
import type { BotApi, UserApi } from "../api/types.js";
import type { IntentParser } from "../intent/IntentParser.js";
import type { Intent } from "../intent/IntentSchema.js";
import { parseCommand, parseSimpleFormat } from "../intent/ruleParser.js";
import { phoneCandidates } from "./phoneCandidates.js";
import { buildTransaction } from "./registerTransaction.js";
import {
  AI_UNAVAILABLE_HINT,
  formatBalance,
  formatCreated,
  formatDeleted,
  formatRecent,
  HELP_REPLY,
  NOT_REGISTERED_REPLY,
  UNKNOWN_REPLY,
} from "./replies.js";
import type { SessionMemory } from "./SessionMemory.js";
import { UserData } from "./UserData.js";
import { UserFacingError } from "./UserFacingError.js";

const RECENT_LIMIT = 5;
const MAX_TEXT_LENGTH = 500;

export interface MessageHandlerDeps {
  api: BotApi;
  parser: IntentParser | null;
  memory: SessionMemory;
  replyUnregistered: boolean;
  countryCode?: string;
  now?: () => Date;
  onError?: (error: unknown) => void;
  onIgnored?: (phone: string, reason: string) => void;
}

interface Interpretation {
  intent: Intent | null;
  aiFailed: boolean;
}

export const createMessageHandler = (deps: MessageHandlerDeps) => {
  const now = deps.now ?? (() => new Date());

  const registeredApi = async (phone: string): Promise<UserApi> => {
    const timestamp = now().getTime();
    const known = deps.memory.verifiedPhone(phone, timestamp);
    if (known) return deps.api.forPhone(known);

    let lastError: unknown;
    for (const candidate of phoneCandidates(phone, deps.countryCode ?? "")) {
      const api = deps.api.forPhone(candidate);
      try {
        await api.me();
        deps.memory.markVerified(phone, candidate, timestamp);
        return api;
      } catch (error) {
        if (apiErrorCode(error) !== "phone_not_registered") throw error;
        lastError = error;
      }
    }
    throw lastError;
  };

  const interpret = async (text: string, data: UserData): Promise<Interpretation> => {
    if (!deps.parser) return { intent: parseSimpleFormat(text), aiFailed: false };
    try {
      const intent = await deps.parser.parse(text, {
        now: now(),
        accounts: data.accounts,
        categories: data.categories,
      });
      return { intent: intent ?? parseSimpleFormat(text), aiFailed: false };
    } catch (error) {
      deps.onError?.(error);
      return { intent: parseSimpleFormat(text), aiFailed: true };
    }
  };

  const run = async (phone: string, api: UserApi, intent: Intent, data?: UserData) => {
    switch (intent.action) {
      case "help":
        return HELP_REPLY;
      case "balance":
        return formatBalance(data?.accounts ?? (await api.listAccounts()));
      case "recent":
        return formatRecent(await api.listTransactions(RECENT_LIMIT));
      case "delete_last": {
        const last = deps.memory.takeLastTransaction(phone);
        if (!last) return "No tengo un movimiento reciente tuyo para borrar. Puedes eliminarlo desde la web.";
        await api.deleteTransaction(last.id);
        return formatDeleted(last);
      }
      case "create_transaction": {
        if (!intent.transaction) return UNKNOWN_REPLY;
        const userData = data ?? (await UserData.load(api));
        const payload = await buildTransaction(userData, intent.transaction, now());
        const created = await api.createTransaction(payload);
        deps.memory.rememberTransaction(phone, created);
        return formatCreated(created, userData.created);
      }
      default:
        return intent.reply?.trim() || UNKNOWN_REPLY;
    }
  };

  const toReply = (phone: string, error: unknown) => {
    if (error instanceof UserFacingError) return error.message;
    const code = apiErrorCode(error);
    if (code === "phone_not_registered" || code === "user_inactive") {
      deps.memory.forget(phone);
      deps.onIgnored?.(
        phone,
        code === "user_inactive"
          ? "el usuario está desactivado"
          : "el número no está registrado en la web (revisa el teléfono en Mi perfil)",
      );
    }
    if (code === "phone_not_registered") {
      return deps.replyUnregistered ? NOT_REGISTERED_REPLY(phone) : null;
    }
    if (code === "user_inactive") return null;
    deps.onError?.(error);
    if (code === "invalid_bot_key") return "⚠️ El bot está mal configurado (BOT_API_KEY). Avísale al administrador.";
    if (isConnectionError(error)) return "⚠️ No pude conectarme con el servidor. Intenta en un momento.";
    const message = apiErrorMessage(error);
    return message ? `No pude completarlo: ${message}` : "Ocurrió un error. Intenta otra vez.";
  };

  return async (phone: string, rawText: string): Promise<string | null> => {
    const text = rawText.trim().slice(0, MAX_TEXT_LENGTH);
    if (!text) return null;

    try {
      const api = await registeredApi(phone);

      const command = parseCommand(text);
      if (command) return await run(phone, api, command);

      const data = await UserData.load(api);
      const { intent, aiFailed } = await interpret(text, data);
      if (!intent) return aiFailed ? AI_UNAVAILABLE_HINT : UNKNOWN_REPLY;
      return await run(phone, api, intent, data);
    } catch (error) {
      return toReply(phone, error);
    }
  };
};

export type MessageHandler = ReturnType<typeof createMessageHandler>;
