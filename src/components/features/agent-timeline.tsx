import { Bot, CheckCircle2 } from "lucide-react";
import type { AgentInsight } from "@/types/issue";

export function AgentTimeline({ insights }: { insights: AgentInsight[] }) {
  return (
    <div className="space-y-4">
      {insights.map((insight, index) => (
        <div key={`${insight.label}-${index}`} className="flex gap-3">
          <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-md bg-teal-100 text-teal-800">
            {index === insights.length - 1 ? (
              <CheckCircle2 className="size-4" aria-hidden="true" />
            ) : (
              <Bot className="size-4" aria-hidden="true" />
            )}
          </span>
          <div>
            <p className="text-sm font-semibold">{insight.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{insight.value}</p>
            {typeof insight.confidence === "number" ? (
              <p className="mt-1 text-xs font-semibold text-primary">{insight.confidence}% confidence</p>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
