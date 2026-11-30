/** Month grid helpers (UTC-safe, date-only). Weeks start on Monday. */
export function parseMonth(value: string | undefined, fallback: string): { year: number; month: number } {
  const m = /^(\d{4})-(\d{2})$/.exec(value ?? "") ?? /^(\d{4})-(\d{2})/.exec(fallback)!;
  const year = Number(m[1]);
  const month = Math.min(12, Math.max(1, Number(m[2])));
  return { year, month };
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

export function monthGrid(year: number, month: number): { days: { date: string; inMonth: boolean }[]; from: string; to: string } {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday = 0
  const start = new Date(first.getTime() - offset * 86_400_000);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = Math.ceil((offset + daysInMonth) / 7) * 7;
  const days = Array.from({ length: cells }, (_, i) => {
    const d = new Date(start.getTime() + i * 86_400_000);
    return { date: iso(d), inMonth: d.getUTCMonth() === month - 1 };
  });
  return { days, from: days[0].date, to: days[days.length - 1].date };
}

export function shiftMonth(year: number, month: number, delta: number): string {
  const d = new Date(Date.UTC(year, month - 1 + delta, 1));
  return iso(d).slice(0, 7);
}
