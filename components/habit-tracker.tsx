"use client";

import { useEffect, useRef } from "react";
import { Check } from "lucide-react";
import type { HabitsData } from "@/lib/hooks/useHabits";
import { useUpdateProgress } from "@/lib/hooks/useProgress";
import { dayKey } from "@/lib/calendar";
import { cn } from "@/lib/utils";

interface HabitTrackerProps {
  year: number;
  month: number;
  today: string;
  data: HabitsData;
}

export function HabitTracker({ year, month, today, data }: HabitTrackerProps) {
  const update = useUpdateProgress();
  const grid = useRef<HTMLDivElement>(null);
  const checks = new Map(data.progress);
  const days = Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => {
    const date = new Date(year, month, i + 1);
    return { key: dayKey(date), number: i + 1, label: date.toLocaleDateString("en-US", { weekday: "short" }) };
  });

  useEffect(() => {
    const container = grid.current;
    if (!container) return;
    const current = container.querySelector<HTMLElement>('[aria-current="date"]');
    const column = current?.offsetWidth ?? 0;
    const sticky = container.querySelector("th")?.offsetWidth ?? 0;
    const visibleDays = column ? Math.floor((container.clientWidth - sticky) / column) : 0;
    container.scrollLeft = current ? current.offsetLeft - sticky - Math.floor(visibleDays / 2) * column : 0;
  }, [year, month, today, data.habits.length]);

  if (!data.habits.length) {
    return (
      <section className="panel px-6 py-12 text-center">
        <h3 className="text-lg font-medium">No habits yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">Choose Manage habits to add your first habit.</p>
      </section>
    );
  }

  return (
    <section aria-label="Daily tracker" className="panel overflow-hidden">
      {update.isError && <p role="alert" className="px-5 pt-4 text-sm text-rose-300">Check-in was not saved. Try again.</p>}
      <div ref={grid} className="relative overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-center text-sm">
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 border-r bg-card px-4 text-left font-medium">Habit</th>
              {days.map(day => (
                <th key={day.key} scope="col" aria-current={day.key === today ? "date" : undefined}
                  className={cn("min-w-10 xl:min-w-8 py-3 font-medium", day.key === today && "bg-primary/10 text-primary")}>
                  <span className="block text-[11px] font-normal text-muted-foreground">{day.label}</span>
                  {day.number}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.habits.map(habit => (
              <tr key={habit.id}>
                <th scope="row" className="sticky left-0 z-10 border-r border-t bg-card px-4 py-4 text-left font-medium">
                  <span className="flex w-24 items-center gap-2 sm:w-40">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: habit.color ?? "#86e5ad" }} />
                    <span className="break-words min-w-0" title={habit.name}>{habit.name}</span>
                  </span>
                </th>
                {days.map(({ key }) => {
                  const checked = checks.get(`${habit.id}-${key}`) ?? false;
                  const future = key > today;
                  return (
                    <td key={key} className={cn("border-t", key === today && "bg-primary/10")}>
                      <button type="button" aria-pressed={checked} aria-label={`${habit.name}, ${key}`}
                        disabled={future || update.isPending}
                        onClick={() => update.mutate({ habitId: habit.id, date: key, completed: !checked })}
                        className={cn("mx-auto grid h-8 w-8 xl:h-7 xl:w-7 place-items-center rounded-lg",
                          checked ? "bg-primary text-primary-foreground" : "border border-input bg-secondary enabled:hover:border-primary",
                          future && "opacity-30")}>
                        {checked && <Check size={17} strokeWidth={2.6} aria-hidden="true" />}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
