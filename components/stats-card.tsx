import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
}

export function StatsCard({ title, value, icon: Icon }: StatsCardProps) {
  return (
    <div className="panel px-4 py-4 sm:px-5">
      <dt className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <Icon size={16} className="text-primary" aria-hidden="true" />{title}
      </dt>
      <dd className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{value}</dd>
    </div>
  );
}
