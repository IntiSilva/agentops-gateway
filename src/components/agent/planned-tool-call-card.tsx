import { ArrowRight } from "lucide-react";

import type { PlannedToolCall } from "@/lib/types/agent";

type PlannedToolCallCardProps = {
  call: PlannedToolCall;
};

export function PlannedToolCallCard({ call }: PlannedToolCallCardProps) {
  return (
    <article className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-start gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-xs font-semibold text-primary">
          {call.sequence}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-all font-mono text-sm font-semibold text-foreground">
              {call.toolName}
            </h3>
            <ArrowRight
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            <p className="text-sm text-foreground/75">
              {call.requestedAction}
            </p>
          </div>
          <p className="mt-2 rounded-md border border-border bg-muted/55 px-2.5 py-1.5 font-mono text-xs text-muted-foreground">
            {call.inputSummary}
          </p>
        </div>
      </div>
    </article>
  );
}
