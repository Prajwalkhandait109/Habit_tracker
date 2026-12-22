import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateStats, calendarDays, dayKey, isDayKey, readYear, todayIn, yearRange } from "../lib/calendar.ts";

const habits = [{ id: 1, name: "Read" }];
const records = (...dates) => dates.map(date => ({ habitId: 1, date }));

test("all twelve months, including the correct leap day", () => {
  assert.equal(calendarDays(2024).length, 366);
  assert.equal(calendarDays(2026).length, 365);
  assert.equal(calendarDays(2100).length, 365);
  assert.deepEqual(yearRange(2026), { start: "2026-01-01", end: "2026-12-31" });
  assert.equal(new Set(calendarDays(2026).map(day => day.slice(5, 7))).size, 12);
  assert.equal(isDayKey("2024-02-29"), true);
  assert.equal(isDayKey("2026-02-29"), false);
  assert.equal(readYear("2026abc"), null);
});

test("save the selected local date across time zones and the year boundary", () => {
  assert.equal(dayKey(new Date(2026, 5, 1)), "2026-06-01");
  const now = new Date("2026-12-31T19:00:00Z");
  assert.equal(todayIn("Asia/Kolkata", now), "2027-01-01");
  assert.equal(todayIn("America/New_York", now), "2026-12-31");
});

test("prior December counts toward a streak but not January totals", () => {
  const stats = calculateStats(2026, "2026-01-02", habits, records("2025-12-31", "2026-01-01"));
  assert.equal(stats.totalCompleted, 1);
  assert.equal(stats.currentStreak, 2);
  assert.equal(stats.todayCompletion, 0);
  assert.equal(stats.monthlyStats[0].completion, 50);
  assert.equal(stats.monthlyStats.length, 12);
});

test("missed dates break streaks, today may still be in progress", () => {
  const checks = records("2026-03-19", "2026-03-20", "2026-03-22");
  const stats = calculateStats(2026, "2026-03-23", habits, checks);
  assert.equal(stats.currentStreak, 1);
  assert.equal(stats.bestStreak, 2);
  assert.equal(calculateStats(2026, "2026-03-24", habits, checks).currentStreak, 0);
});

test("the heatmap ignores duplicates, inactive habits and future check-ins", () => {
  const stats = calculateStats(2026, "2026-06-01", [...habits, { id: 2, name: "Walk" }], [
    ...records("2026-06-01", "2026-06-01", "2026-06-02"),
    { habitId: 3, date: "2026-06-01" },
  ]);
  assert.equal(stats.totalCompleted, 1);
  assert.equal(stats.todayCompletion, 50);
  assert.deepEqual(stats.daily.at(-1), { date: "2026-06-01", value: 50 });
});

test("do not penalize days before a habit existed", () => {
  const stats = calculateStats(2026, "2026-12-22", [{ ...habits[0], start: "2026-12-22" }], records("2026-12-22"));
  assert.equal(stats.totalPossible, 1);
  assert.equal(stats.completionRate, 100);
  assert.equal(stats.monthlyStats[11].completion, 100);
  assert.equal(calculateStats(2027, "2026-12-22", habits, []).daysCompleted, 0);
  assert.equal(calculateStats(2026, "2026-12-22", [], []).bestStreak, 0);
});
