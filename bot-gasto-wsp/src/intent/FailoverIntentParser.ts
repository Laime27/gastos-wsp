import type { IntentContext, IntentParser } from "./IntentParser.js";

const RATE_LIMIT_COOLDOWN_MS = 60_000;
const ERROR_COOLDOWN_MS = 15_000;
const NOT_FOUND_COOLDOWN_MS = 60 * 60_000;

const errorStatus = (error: unknown) => {
  const status = (error as { status?: unknown } | undefined)?.status;
  if (typeof status === "number") return status;
  const match = error instanceof Error ? error.message.match(/\b(4\d\d|5\d\d)\b/) : null;
  return match ? Number(match[1]) : undefined;
};

export const cooldownFor = (error: unknown) => {
  const status = errorStatus(error);
  if (status === 404) return NOT_FOUND_COOLDOWN_MS;
  if (status === 429) return RATE_LIMIT_COOLDOWN_MS;
  return ERROR_COOLDOWN_MS;
};

export class FailoverIntentParser implements IntentParser {
  private readonly blockedUntil: number[];
  private current = 0;

  constructor(
    private readonly parsers: IntentParser[],
    private readonly clock: () => number = Date.now,
    private readonly onFailover?: (index: number, error: unknown) => void,
  ) {
    if (parsers.length === 0) throw new Error("FailoverIntentParser necesita al menos un parser");
    this.blockedUntil = parsers.map(() => 0);
  }

  private order() {
    const indexes = this.parsers.map((_, offset) => (this.current + offset) % this.parsers.length);
    const now = this.clock();
    const available = indexes.filter((index) => this.blockedUntil[index]! <= now);
    return available.length > 0 ? available : indexes;
  }

  async parse(text: string, context: IntentContext) {
    let lastError: unknown;
    for (const index of this.order()) {
      try {
        const intent = await this.parsers[index]!.parse(text, context);
        this.current = index;
        return intent;
      } catch (error) {
        lastError = error;
        this.blockedUntil[index] = this.clock() + cooldownFor(error);
        this.onFailover?.(index, error);
      }
    }
    throw lastError;
  }
}
