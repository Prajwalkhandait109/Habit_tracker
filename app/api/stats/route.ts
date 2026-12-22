import { NextRequest, NextResponse } from "next/server";
import { and, eq, lte } from "drizzle-orm";
import { db } from "@/db";
import { habits, dailyProgress } from "@/db/schema";
import { getRequestUser } from "@/lib/auth";
import { calculateStats, yearRange, readYear, todayIn } from "@/lib/calendar";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await getRequestUser(request);
    if (!user) return NextResponse.json({ error: "Choose a username first" }, { status: 401 });

    const params = request.nextUrl.searchParams;
    let today: string;
    try {
      today = todayIn(params.get("timeZone") || "UTC");
    } catch {
      return NextResponse.json({ error: "Invalid time zone" }, { status: 400 });
    }
    const year = readYear(params.get("year"), today);
    if (year === null) return NextResponse.json({ error: "Invalid year" }, { status: 400 });
    const { end } = yearRange(year);
    const active = and(eq(habits.userId, user.id), eq(habits.isActive, true));
    const [allHabits, progress] = await Promise.all([
      db.select({ id: habits.id, name: habits.name, createdAt: habits.createdAt }).from(habits).where(active),
      db.select({ habitId: dailyProgress.habitId, date: dailyProgress.date })
        .from(dailyProgress)
        .innerJoin(habits, eq(dailyProgress.habitId, habits.id))
        .where(and(active, eq(dailyProgress.completed, true),
          lte(dailyProgress.date, end))),
    ]);
    // Include prior dates for streaks spanning December and January.
    const profileHabits = allHabits.map(habit => ({
      id: habit.id,
      name: habit.name,
      start: habit.createdAt ? todayIn(params.get("timeZone") || "UTC", habit.createdAt) : undefined,
    }));
    return NextResponse.json(calculateStats(year, today, profileHabits, progress));
  } catch {
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
