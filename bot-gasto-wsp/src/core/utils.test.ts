import { guessAccountKind } from "./accountKind.js";
import { resolveOccurredAt, toIsoDay } from "./dates.js";
import { formatMoney, isValidCents, parseAmount, toCents } from "./money.js";
import { capitalize, findByName, normalize } from "./text.js";

describe("text", () => {
  const items = [{ name: "Comida" }, { name: "Transporte público" }, { name: "Salud" }];

  it("normalizes case, accents and symbols", () => {
    expect(normalize("  Pública, ¡Ñandú!  ")).toBe("publica nandu");
    expect(capitalize("  comida  rápida ")).toBe("Comida rápida");
  });

  it("finds names ignoring case, accents and plurals", () => {
    expect(findByName(items, "COMIDA")).toEqual({ name: "Comida" });
    expect(findByName(items, "comidas")).toEqual({ name: "Comida" });
    expect(findByName(items, "transporte")).toEqual({ name: "Transporte público" });
    expect(findByName(items, "salúd")).toEqual({ name: "Salud" });
  });

  it("returns nothing when no name fits", () => {
    expect(findByName(items, "Ropa")).toBeUndefined();
    expect(findByName(items, "")).toBeUndefined();
  });
});

describe("money", () => {
  it("converts and validates amounts", () => {
    expect(toCents(15.5)).toBe(1550);
    expect(toCents(0.29)).toBe(29);
    expect(isValidCents(0)).toBe(false);
    expect(isValidCents(3_000_000_000)).toBe(false);
    expect(formatMoney(1550)).toMatch(/S\/\s?15\.50/);
  });

  it("parses amounts written by people", () => {
    expect(parseAmount("15,50")).toBe(15.5);
    expect(parseAmount("S/20")).toBe(20);
    expect(parseAmount("abc")).toBeUndefined();
  });
});

describe("dates", () => {
  const now = new Date(2026, 10, 23, 15, 30);

  it("keeps the current time for today or no date", () => {
    expect(resolveOccurredAt(undefined, now)).toBe(now.toISOString());
    expect(resolveOccurredAt(toIsoDay(now), now)).toBe(now.toISOString());
  });

  it("uses noon of a past day", () => {
    const occurred = new Date(resolveOccurredAt("2026-11-22", now));
    expect(toIsoDay(occurred)).toBe("2026-11-22");
    expect(occurred.getHours()).toBe(12);
  });

  it("ignores invalid dates", () => {
    expect(resolveOccurredAt("ayer", now)).toBe(now.toISOString());
  });
});

describe("guessAccountKind", () => {
  it("guesses the account type from its name", () => {
    expect(guessAccountKind("Efectivo")).toBe("cash");
    expect(guessAccountKind("Yape")).toBe("wallet");
    expect(guessAccountKind("BBVA")).toBe("bank");
    expect(guessAccountKind("Ahorros")).toBe("wallet");
  });
});
