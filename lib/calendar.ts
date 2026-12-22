// All API date keys are calendar dates, never instants at UTC midnight.
export function dayKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isDayKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function todayIn(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

export function readYear(value: string | null, today = dayKey(new Date())) {
  if (value === null) return Number(today.slice(0, 4));
  return /^[1-9]\d{3}$/.test(value) ? Number(value) : null;
}

export function yearRange(year: number) {
  return { start: `${year}-01-01`, end: `${year}-12-31` };
}

export function calendarDays(year: number) {
  const days: string[] = [];
  for (const d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
    days.push(dayKey(d));
  }
  return days;
}

function streaks(complete: string[], today: string) {
  let current = 0;
  let best = 0;
  let previous = -Infinity;
  const day = 86_400_000;
  for (const key of complete) {
    const date = Date.parse(key);
    current = date - previous === day ? current + 1 : 1;
    previous = date;
    best = Math.max(best, current);
  }
  // An unfinished day only breaks a streak after midnight.
  return { current: Date.parse(today) - previous <= day ? current : 0, best };
}

export function calculateStats(
  year: number,
  today: string,
  habits: { id: number; name: string; start?: string }[],
  completed: { habitId: number; date: string }[],
) {
  const yearDays = calendarDays(year);
  const days = yearDays.filter(day => day <= today);
  const byDay = new Map<string, Set<number>>();
  const starts = new Map(habits.map(h => [h.id, h.start ?? yearDays[0]]));

  for (const { habitId, date } of completed) {
    const start = starts.get(habitId);
    if (!start || date > today || date > yearDays[yearDays.length - 1]) continue;
    // Backfilled checkmarks are valid even before the habit was entered.
    if (date < start) starts.set(habitId, date);
    if (!byDay.has(date)) byDay.set(date, new Set());
    byDay.get(date)!.add(habitId);
  }

  const count = (date: string) => byDay.get(date)?.size ?? 0;
  const possible = (date: string) => habits.filter(h => starts.get(h.id)! <= date).length;
  const percent = (n: number, total: number) => total ? n * 100 / total : 0;
  const totalCompleted = days.reduce((sum, day) => sum + count(day), 0);
  const totalPossible = days.reduce((sum, day) => sum + possible(day), 0);
  const history = Array.from(byDay.keys()).sort();
  const fullDays = history.filter(day => count(day) === possible(day));
  const isCurrentYear = today.startsWith(`${year}-`);

  const monthlyStats = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(year, i, 1);
    const prefix = dayKey(month).slice(0, 7);
    const elapsed = days.filter(day => day.startsWith(prefix));
    const total = elapsed.reduce((sum, day) => sum + count(day), 0);
    return {
      month: month.toLocaleString("en-US", { month: "long" }),
      completion: percent(total, elapsed.reduce((sum, day) => sum + possible(day), 0)),
      totalDays: new Date(year, i + 1, 0).getDate(),
    };
  });

  return {
    totalHabits: habits.length,
    todayCompletion: isCurrentYear ? percent(count(today), habits.length) : 0,
    todayCompleted: isCurrentYear ? count(today) : 0,
    currentStreak: isCurrentYear ? streaks(fullDays, today).current : 0,
    bestStreak: streaks(fullDays.filter(date => date >= yearDays[0]), today).best,
    totalCompleted,
    totalPossible,
    yearProgress: percent(days.length, yearDays.length),
    daysRemaining: yearDays.length - days.length,
    daysCompleted: days.length,
    completionRate: Math.round(percent(totalCompleted, totalPossible)),
    monthlyStats,
    daily: days.map(date => ({ date, value: Math.round(percent(count(date), possible(date))) })),
    habitStats: habits.map(habit => {
      const checks = history.filter(day => byDay.get(day)!.has(habit.id));
      return {
        habitId: habit.id,
        habitName: habit.name,
        completion: percent(checks.filter(day => day >= yearDays[0]).length,
          days.filter(day => day >= starts.get(habit.id)!).length),
        streak: isCurrentYear ? streaks(checks, today).current : 0,
      };
    }),
  };
}
