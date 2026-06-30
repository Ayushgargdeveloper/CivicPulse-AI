import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Building2, ChartNoAxesCombined, FilePlus2, ListChecks } from "lucide-react";

const items: Array<{ href: string; label: string; icon: LucideIcon; value: string }> = [
  { href: "/report", label: "Intake Queue", icon: FilePlus2, value: "12" },
  { href: "/issues", label: "Validated Issues", icon: ListChecks, value: "86" },
  { href: "/authority", label: "Department Tasks", icon: Building2, value: "31" },
  { href: "/impact", label: "Impact Metrics", icon: ChartNoAxesCombined, value: "94%" }
];

export function Sidebar() {
  return (
    <aside className="rounded-lg border border-border bg-card p-3 shadow-sm">
      <p className="px-2 py-2 text-xs font-semibold uppercase tracking-normal text-muted-foreground">
        Operations Center
      </p>
      <div className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="focus-ring flex items-center justify-between rounded-md px-3 py-3 text-sm transition hover:bg-muted"
          >
            <span className="flex items-center gap-3 font-medium">
              <item.icon className="size-4 text-primary" aria-hidden="true" />
              {item.label}
            </span>
            <span className="text-xs font-semibold text-muted-foreground">{item.value}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
