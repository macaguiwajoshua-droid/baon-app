// ===== Step 3 · FR-03 · js/budget.js =====
// ADD everything below at the bottom of your existing js/budget.js
// (uses fromISODate, toISODate and CATEGORIES from earlier steps)

/** Number of days in each budget period. */
export const PERIOD_DAYS = { daily: 1, weekly: 7, monthly: 30 };
const DAY_MS = 24 * 60 * 60 * 1000;
const round2 = (n) => Math.round(n * 100) / 100;
const startOfDay = (d) => fromISODate(toISODate(d));
const daysBetween = (a, b) => Math.round((b - a) / DAY_MS);

/** Current budget window: start inclusive, end exclusive. */
export function currentWindow(budget, today = new Date()) {
  const len = PERIOD_DAYS[budget.period] ?? 7;
  const first = fromISODate(budget.startDate);
  const elapsed = daysBetween(first, startOfDay(today));
  const n = elapsed < 0 ? 0 : Math.floor(elapsed / len);
  const start = new Date(first.getTime() + n * len * DAY_MS);
  const end = new Date(start.getTime() + len * DAY_MS);
  return { start, end };
}

/** Summarize spending for the current budget window. */
export function summarize(budget, expenses, today = new Date()) {
  const { start, end } = currentWindow(budget, today);
  const inWindow = expenses.filter((e) => {
    const d = fromISODate(e.date);
    return d >= start && d < end;
  });
  const total = (list) =>
    round2(list.reduce((sum, e) => sum + Number(e.amount), 0));

  const spent = total(inWindow);
  const remaining = round2(budget.amount - spent);
  const daysLeft = Math.max(1, daysBetween(startOfDay(today), end));
  const safePerDay = remaining > 0 ? round2(remaining / daysLeft) : 0;
  const percentUsed = budget.amount > 0
    ? Math.min(100, Math.round((spent / budget.amount) * 100)) : 0;

  let status = 'ok';
  if (spent > budget.amount) status = 'over';
  else if (percentUsed >= 80) status = 'warning';

  const byCategory = CATEGORIES
    .map((c) => {
      const mine = inWindow.filter((e) => e.category === c.id);
      return { ...c, total: total(mine) };
    })
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  return {
    spent, remaining, daysLeft, safePerDay, percentUsed, status,
    byCategory, count: inWindow.length,
  };
}
