import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  delta?: string;
  tone?: "teal" | "gold" | "blue";
}

export function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  tone = "teal",
}: StatCardProps) {
  return (
    <div className={`stat-card ${tone}`}>
      <Icon size={31} strokeWidth={1.8} aria-hidden="true" />
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {delta ? <div className="stat-delta">{delta}</div> : null}
      </div>
    </div>
  );
}
