"use client";

import { useEffect, useRef } from "react";
import { calendarDays } from "@/lib/calendar";
import { cn } from "@/lib/utils";

interface HeatmapProps {
  data: { date: string; value: number }[];
  year: number;
  today: string;
}

const shades = ["bg-white/10", "bg-emerald-900", "bg-emerald-700", "bg-emerald-500", "bg-primary"];

export function Heatmap({ data, year, today }: HeatmapProps) {
  const values = new Map(data.map(item => [item.date, item.value]));
  const days = calendarDays(year);
  const firstWeekday = new Date(year, 0, 1).getDay();
  const container = useRef<HTMLDivElement>(null);
  const monthLabels = Array.from({ length: 12 }, (_, index) => {
    const month = new Date(year, index, 1).toLocaleString("en-US", { month: "short" });
    const offset = days.findIndex(day => Number(day.slice(5, 7)) === index + 1);
    return { month, column: 1 + Math.floor((offset + firstWeekday) / 7) };
  });

  useEffect(() => {
    const grid = container.current;
    if (grid) {
      const current = grid.querySelector<HTMLElement>('[aria-current="date"]');
      grid.scrollLeft = current ? current.offsetLeft - grid.clientWidth / 2 : 0;
    }
  }, [year, today]);

  return (
    <section className="panel p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-medium">Activity in {year}</h3>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          Less {shades.map(color => <span key={color} className={cn("h-3 w-3 rounded-sm", color)} />)} More
        </div>
      </div>
      <div className="flex gap-3 text-xs text-muted-foreground">
        <div className="grid grid-rows-7 gap-[3px] pt-[26px]">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day =>
            <span key={day} className="h-[13px] leading-[13px]">{day}</span>)}
        </div>
        <div className="relative flex-1 overflow-x-auto pb-2" ref={container}>
          <div className="grid min-w-[860px] gap-[3px] p-[3px]"
            style={{ gridTemplateColumns: `repeat(${Math.ceil((firstWeekday + days.length) / 7)}, minmax(0,1fr))`, gridTemplateRows: "20px repeat(7, 13px)" }}>
            {monthLabels.map(({ month, column }) => (
              <span key={month} style={{ gridColumn: column, gridRow: 1 }}>{month}</span>
            ))}
            {days.map((date, index) => {
              const offset = firstWeekday + index;
              const value = values.get(date) ?? 0;
              const label = date > today ? date : `${date} · ${value}% completed`;
              return (
                <span key={date} title={label} aria-label={label} role="img"
                  aria-current={date === today ? "date" : undefined}
                  style={{ gridColumn: 1 + Math.floor(offset / 7), gridRow: 2 + offset % 7 }}
                  className={cn("rounded-[3px]", shades[Math.ceil(value / 25)],
                    date > today && "opacity-25", date === today && "ring-1 ring-white ring-offset-1 ring-offset-card")} />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
