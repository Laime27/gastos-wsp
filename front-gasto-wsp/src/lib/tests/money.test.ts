import { centsToInput, formatMoney, inputToCents, MONEY_PATTERN } from "../money";

describe("money", () => {
  it("formats cents as soles", () => {
    expect(formatMoney(1550)).toMatch(/S\/\s?15\.50/);
    expect(formatMoney(-20000)).toMatch(/200\.00/);
  });

  it("converts between cents and the input value", () => {
    expect(centsToInput(1550)).toBe("15.50");
    expect(inputToCents("15.5")).toBe(1550);
    expect(inputToCents("0.29")).toBe(29);
    expect(inputToCents("-10")).toBe(-1000);
  });

  it("accepts amounts with up to two decimals", () => {
    expect(MONEY_PATTERN.test("10")).toBe(true);
    expect(MONEY_PATTERN.test("10.25")).toBe(true);
    expect(MONEY_PATTERN.test("10.255")).toBe(false);
    expect(MONEY_PATTERN.test("abc")).toBe(false);
  });
});
