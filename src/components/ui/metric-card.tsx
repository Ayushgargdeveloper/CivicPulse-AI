import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  helper,
  icon: Icon,
  tone = "default"
}: {
  label: string;
  value: string;
  helper: string;
  icon: LucideIcon;
  tone?: "default" | "urgent" | "success";
}) {
  return (
    <div className="group rounded-lg border border-border/80 bg-card/95 p-5 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-panel">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-md transition group-hover:scale-105",
            tone === "urgent" && "bg-red-400/15 text-red-200",
            tone === "success" && "bg-emerald-400/15 text-emerald-200",
            tone === "default" && "bg-teal-400/15 text-teal-200"
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-normal">{value}</p>
      <p className="mt-2 text-sm text-muted-foreground">{helper}</p>
    </div>
  );
}
