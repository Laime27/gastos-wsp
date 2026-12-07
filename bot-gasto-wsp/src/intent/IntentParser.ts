import type { Account, Category } from "../api/types.js";
import type { Intent } from "./IntentSchema.js";

export interface IntentContext {
  now: Date;
  accounts: Account[];
  categories: Category[];
}

export interface IntentParser {
  parse(text: string, context: IntentContext): Promise<Intent | null>;
}
