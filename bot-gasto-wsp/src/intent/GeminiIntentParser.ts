import { GoogleGenAI } from "@google/genai";
import { buildPrompt } from "./buildPrompt.js";
import type { IntentContext, IntentParser } from "./IntentParser.js";
import { INTENT_JSON_SCHEMA, IntentSchema } from "./IntentSchema.js";

const REQUEST_TIMEOUT_MS = 20_000;

export class GeminiIntentParser implements IntentParser {
  private readonly ai: GoogleGenAI;

  constructor(
    apiKey: string,
    readonly model: string,
  ) {
    this.ai = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: REQUEST_TIMEOUT_MS, retryOptions: { attempts: 1 } },
    });
  }

  async parse(text: string, context: IntentContext) {
    const response = await this.ai.models.generateContent({
      model: this.model,
      contents: text,
      config: {
        systemInstruction: buildPrompt(context),
        responseMimeType: "application/json",
        responseJsonSchema: INTENT_JSON_SCHEMA,
        temperature: 0,
      },
    });

    const raw = response.text;
    if (!raw) return null;
    const parsed = IntentSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  }
}
