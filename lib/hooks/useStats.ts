import { useQuery } from "@tanstack/react-query";
import type { calculateStats } from "@/lib/calendar";

export function useStats(year: number, today: string) {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return useQuery<ReturnType<typeof calculateStats>>({
    queryKey: ["stats", year, timeZone, today],
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({ year: String(year), timeZone });
      const response = await fetch(`/api/stats?${params}`, { signal });
      if (!response.ok) throw new Error("Failed to fetch stats");
      return response.json();
    },
  });
}
