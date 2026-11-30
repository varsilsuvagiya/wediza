import { describe, expect, it } from "vitest";
import { monthGrid, parseMonth, shiftMonth } from "@/lib/calendar";

describe("calendar", () => {
  it("builds a Monday-first grid", () => {
    const g = monthGrid(2027, 1); // 1 Jan 2027 is a Friday
    expect(g.from).toBe("2026-12-28");
    expect(g.days.length % 7).toBe(0);
    expect(g.days.find((d) => d.date === "2027-01-01")?.inMonth).toBe(true);
    expect(g.days[0].inMonth).toBe(false);
  });
  it("handles February in a leap year", () => {
    const g = monthGrid(2028, 2);
    expect(g.days.filter((d) => d.inMonth).length).toBe(29);
  });
  it("shifts across years", () => {
    expect(shiftMonth(2027, 1, -1)).toBe("2026-12");
    expect(shiftMonth(2026, 12, 1)).toBe("2027-01");
  });
  it("parses or falls back", () => {
    expect(parseMonth("2027-03", "2026-11-30")).toEqual({ year: 2027, month: 3 });
    expect(parseMonth("bogus", "2026-11-30")).toEqual({ year: 2026, month: 11 });
  });
});
