import { FailoverIntentParser } from "./FailoverIntentParser.js";
import type { IntentContext, IntentParser } from "./IntentParser.js";

const CONTEXT: IntentContext = { now: new Date(), accounts: [], categories: [] };

const rateLimited = Object.assign(new Error("quota"), { status: 429 });

const parser = (name: string, fail?: () => boolean): IntentParser & { calls: number } => {
  const instance = {
    calls: 0,
    parse: async () => {
      instance.calls += 1;
      if (fail?.()) throw rateLimited;
      return { action: "unknown" as const, reply: name };
    },
  };
  return instance;
};

describe("FailoverIntentParser", () => {
  it("uses the first key while it works", async () => {
    const first = parser("first");
    const second = parser("second");
    const failover = new FailoverIntentParser([first, second]);

    expect((await failover.parse("hola", CONTEXT))?.reply).toBe("first");
    expect(second.calls).toBe(0);
  });

  it("moves to the next key when one fails and skips it while cooling down", async () => {
    let now = 0;
    const first = parser("first", () => true);
    const second = parser("second");
    const onFailover = vi.fn();
    const failover = new FailoverIntentParser([first, second], () => now, onFailover);

    expect((await failover.parse("hola", CONTEXT))?.reply).toBe("second");
    expect(onFailover).toHaveBeenCalledWith(0, rateLimited);

    await failover.parse("hola", CONTEXT);
    expect(first.calls).toBe(1);

    now = 61_000;
    await failover.parse("hola", CONTEXT);
    expect(second.calls).toBe(3);
  });

  it("throws the last error when every key fails", async () => {
    const failover = new FailoverIntentParser([parser("a", () => true), parser("b", () => true)]);
    await expect(failover.parse("hola", CONTEXT)).rejects.toBe(rateLimited);
  });
});
