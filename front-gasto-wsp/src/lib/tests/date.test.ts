import { endOfDayIso, fromDateTimeLocal, startOfDayIso, toDateTimeLocal } from "../date";

describe("date", () => {
  it("formats a date for a datetime-local input", () => {
    expect(toDateTimeLocal(new Date(2026, 10, 5, 9, 7))).toBe("2026-11-05T09:07");
  });

  it("round-trips a datetime-local value", () => {
    const iso = fromDateTimeLocal("2026-11-05T09:07");
    expect(toDateTimeLocal(new Date(iso))).toBe("2026-11-05T09:07");
  });

  it("builds the start and end of a local day", () => {
    const start = new Date(startOfDayIso("2026-11-05"));
    const end = new Date(endOfDayIso("2026-11-05"));
    expect(start.getHours()).toBe(0);
    expect(end.getHours()).toBe(23);
    expect(end.getTime() - start.getTime()).toBe(24 * 60 * 60 * 1000 - 1);
  });
});
