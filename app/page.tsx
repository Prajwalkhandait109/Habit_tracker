"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { CalendarCheck, CheckCheck, ChevronLeft, ChevronRight, Flame, LogOut, Target } from "lucide-react";
import { useHabits } from "@/lib/hooks/useHabits";
import { useStats } from "@/lib/hooks/useStats";
import { useLogout, useSession } from "@/lib/hooks/useSession";
import { dayKey } from "@/lib/calendar";
import { StatsCard } from "@/components/stats-card";
import { HabitTracker } from "@/components/habit-tracker";
import { HabitManager } from "@/components/habit-manager";
import { Heatmap } from "@/components/heatmap";
import { Button } from "@/components/ui/button";
import { UsernameLogin } from "@/components/username-login";

export default function Home() {
  const session = useSession();
  if (session.isPending) return <p className="p-10 text-center" role="status">Loading profile…</p>;
  if (session.isError) return (
    <main className="grid min-h-screen place-content-center gap-4">
      <p role="alert">Could not load your profile.</p>
      <Button onClick={() => session.refetch()}>Try again</Button>
    </main>
  );
  if (!session.data) return <UsernameLogin />;
  return <Dashboard key={session.data.id} username={session.data.username} />;
}

function Dashboard({ username }: { username: string }) {
  const [today, setToday] = useState(() => dayKey(new Date()));
  const [selection, setSelection] = useState<Date | null>(null);
  const selected = selection ?? new Date(today + "T12:00:00");
  const year = selected.getFullYear();
  const month = selected.getMonth();
  const isThisYear = year === Number(today.slice(0, 4));
  const isThisMonth = dayKey(selected).slice(0, 7) === today.slice(0, 7);
  const logout = useLogout();
  const habits = useHabits(year);
  const stats = useStats(year, today);
  const data = stats.data;
  const monthStats = data?.monthlyStats[month];
  const streak = (isThisYear ? data?.currentStreak : data?.bestStreak) ?? 0;

  useEffect(() => {
    const refresh = () => setToday(dayKey(new Date()));
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-5 sm:px-8">
          <h1 className="flex shrink-0 items-center gap-3 text-xl font-semibold tracking-tight">
            <Image src="/habit-tracker.svg" alt="" width={32} height={32} priority />
            Habit Tracker
          </h1>
          <Button variant="ghost" className="min-w-0 gap-3 px-2 text-muted-foreground"
            title="Switch profile" aria-label={`Switch profile, currently ${username}`}
            onClick={() => logout.mutate()} disabled={logout.isPending}>
            <span className="truncate">{username}</span><LogOut size={16} className="shrink-0" />
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-8 sm:py-10">
        {logout.isError && <p role="alert">Could not switch profiles. Try again.</p>}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <h2 aria-live="polite" className="mr-2 text-2xl font-semibold tracking-tight">
              {selected.toLocaleString("en-US", { month: "long", year: "numeric" })}
            </h2>
            <Button variant="outline" size="icon" aria-label="Previous month"
              disabled={year === 1000 && month === 0} onClick={() => setSelection(new Date(year, month - 1, 1))}>
              <ChevronLeft size={17} />
            </Button>
            <Button variant="outline" size="icon" aria-label="Next month"
              disabled={year === 9999 && month === 11} onClick={() => setSelection(new Date(year, month + 1, 1))}>
              <ChevronRight size={17} />
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setSelection(null)}>Today</Button>
            <HabitManager year={year} />
          </div>
        </div>
        {(habits.isError || stats.isError) && (
          <div role="alert" className="flex items-center justify-between gap-3 text-sm text-rose-300">
            Could not load all tracking data.
            <Button variant="outline" onClick={() => { habits.refetch(); stats.refetch(); }}>Retry</Button>
          </div>
        )}
        {data && monthStats && (
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatsCard title={isThisMonth ? "Today" : "Active habits"} icon={CalendarCheck}
              value={isThisMonth ? `${data.todayCompleted} / ${data.totalHabits}` : String(data.totalHabits)} />
            <StatsCard title={`${monthStats.month} rate`} icon={Target} value={`${Math.round(monthStats.completion)}%`} />
            <StatsCard title={isThisYear ? "Current streak" : "Best streak"} icon={Flame}
              value={`${streak} ${streak === 1 ? "day" : "days"}`} />
            <StatsCard title={`${year} check-ins`} icon={CheckCheck} value={String(data.totalCompleted)} />
          </dl>
        )}
        {habits.isPending && <p role="status">Loading habits…</p>}
        {habits.data && <HabitTracker year={year} month={month} today={today} data={habits.data} />}
        {data && <Heatmap data={data.daily} year={year} today={today} />}
      </main>
    </>
  );
}
