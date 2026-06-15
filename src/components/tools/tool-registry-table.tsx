import { Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ToolRiskBadge } from "@/components/tools/tool-risk-badge";
import { cn } from "@/lib/utils";
import type { ToolRegistryItem } from "@/lib/types/gateway";

type ToolRegistryTableProps = {
  onSelectTool: (toolName: string) => void;
  selectedToolName: string | null;
  tools: readonly ToolRegistryItem[];
};

export function ToolRegistryTable({
  onSelectTool,
  selectedToolName,
  tools,
}: ToolRegistryTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm shadow-primary/5">
      <div className="hidden lg:block">
        <div className="grid grid-cols-[1.15fr_1fr_0.8fr_0.8fr_0.7fr] gap-4 border-b border-border bg-muted/70 px-4 py-3">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Tool
          </p>
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Category
          </p>
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Risk
          </p>
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Policy
          </p>
          <p className="font-heading text-right text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            Inspect
          </p>
        </div>
        <div className="divide-y divide-border">
          {tools.map((tool) => {
            const isSelected = tool.name === selectedToolName;

            return (
              <article
                key={tool.name}
                className={cn(
                  "grid grid-cols-[1.15fr_1fr_0.8fr_0.8fr_0.7fr] items-center gap-4 px-4 py-3 transition-colors",
                  isSelected
                    ? "bg-primary/10 ring-1 ring-primary/25"
                    : "bg-card hover:bg-muted/45",
                )}
              >
                <div className="min-w-0">
                  <h3 className="truncate font-mono text-sm font-semibold text-foreground">
                    {tool.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
                <p className="text-sm capitalize text-foreground/75">
                  {tool.categoryLabel}
                </p>
                <ToolRiskBadge risk={tool.risk} />
                <p className="text-sm text-foreground/75">
                  {tool.policyLabel}
                </p>
                <div className="flex justify-end">
                  <Button
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => onSelectTool(tool.name)}
                    aria-pressed={isSelected}
                    className={!isSelected ? "bg-card" : undefined}
                  >
                    <Eye className="size-3.5" aria-hidden="true" />
                    {isSelected ? "Selected" : "Inspect"}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 p-3 lg:hidden">
        {tools.map((tool) => {
          const isSelected = tool.name === selectedToolName;

          return (
            <article
              key={tool.name}
              className={cn(
                "rounded-lg border p-3 shadow-sm shadow-primary/5",
                isSelected
                  ? "border-primary/35 bg-primary/10"
                  : "border-border bg-card",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="break-all font-mono text-sm font-semibold text-foreground">
                    {tool.name}
                  </h3>
                  <p className="mt-1 text-sm leading-5 text-muted-foreground">
                    {tool.description}
                  </p>
                </div>
                <ToolRiskBadge risk={tool.risk} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Category</dt>
                  <dd className="mt-0.5 capitalize text-foreground">
                    {tool.categoryLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Policy</dt>
                  <dd className="mt-0.5 text-foreground">
                    {tool.policyLabel}
                  </dd>
                </div>
              </dl>
              <Button
                type="button"
                size="sm"
                variant={isSelected ? "default" : "outline"}
                onClick={() => onSelectTool(tool.name)}
                aria-pressed={isSelected}
                className={cn("mt-3 w-full", !isSelected && "bg-card")}
              >
                <Eye className="size-3.5" aria-hidden="true" />
                {isSelected ? "Selected" : "Inspect"}
              </Button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
