import { CheckCircle2, CircleSlash, ShieldAlert } from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import { ToolRiskBadge } from "@/components/tools/tool-risk-badge";
import type { ToolRegistryItem } from "@/lib/types/gateway";

type ToolDetailPaneProps = {
  tool: ToolRegistryItem | undefined;
};

export function ToolDetailPane({ tool }: ToolDetailPaneProps) {
  if (!tool) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-dashed border-border bg-muted/50 px-5 text-center text-sm text-muted-foreground">
        Select a registered tool to inspect policy metadata.
      </div>
    );
  }

  return (
    <aside className="rounded-xl border border-primary/25 bg-[linear-gradient(135deg,var(--status-info-bg),var(--card)_58%)] p-4 shadow-sm shadow-primary/5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Selected tool
          </p>
          <h3 className="mt-1 break-all font-mono text-lg font-semibold text-foreground">
            {tool.name}
          </h3>
        </div>
        <ToolRiskBadge risk={tool.risk} />
      </div>

      <p className="mt-3 text-sm leading-6 text-foreground/75">
        {tool.description}
      </p>

      <div className="mt-4 grid gap-3 text-sm">
        <div className="rounded-lg border border-border bg-card/85 p-3">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Policy
          </p>
          <p className="mt-1 text-foreground">{tool.policyLabel}</p>
        </div>
        <div className="rounded-lg border border-border bg-card/85 p-3">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Input summary
          </p>
          <p className="mt-1 font-mono text-xs leading-5 text-foreground">
            {tool.inputSchemaSummary}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card/85 p-3">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Owner
          </p>
          <p className="mt-1 text-foreground">{tool.owner}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <StatusBadge tone={tool.hasSideEffects ? "warning" : "success"} showDot>
          {tool.hasSideEffects ? (
            <>
              <ShieldAlert className="size-3" aria-hidden="true" />
              {tool.sideEffectLabel}
            </>
          ) : (
            <>
              <CheckCircle2 className="size-3" aria-hidden="true" />
              {tool.sideEffectLabel}
            </>
          )}
        </StatusBadge>
        <StatusBadge tone={tool.requiresApproval ? "warning" : "neutral"} showDot>
          {tool.requiresApproval ? (
            <>
              <ShieldAlert className="size-3" aria-hidden="true" />
              {tool.approvalLabel}
            </>
          ) : (
            <>
              <CircleSlash className="size-3" aria-hidden="true" />
              {tool.approvalLabel}
            </>
          )}
        </StatusBadge>
      </div>
    </aside>
  );
}
