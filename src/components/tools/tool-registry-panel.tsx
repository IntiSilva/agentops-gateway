"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

import { EmptyState } from "@/components/dashboard/empty-state";
import { SectionCard } from "@/components/dashboard/section-card";
import { ToolDetailPane } from "@/components/tools/tool-detail-pane";
import { ToolRegistryTable } from "@/components/tools/tool-registry-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { ToolRegistryItem } from "@/lib/types/gateway";
import type { ToolRisk } from "@/lib/types/tools";

type RiskFilter = "all" | ToolRisk;

const RISK_FILTERS: { label: string; value: RiskFilter }[] = [
  { label: "All", value: "all" },
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
  { label: "Blocked", value: "blocked" },
];

function normalizeSearch(value: string): string {
  return value.trim().toLowerCase();
}

function matchesToolSearch(
  tool: ToolRegistryItem,
  searchToken: string,
): boolean {
  if (searchToken.length === 0) {
    return true;
  }

  const haystack = [
    tool.name,
    tool.description,
    tool.categoryLabel,
    tool.policyLabel,
    tool.owner,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(searchToken);
}

type ToolRegistryPanelProps = {
  tools: readonly ToolRegistryItem[];
};

export function ToolRegistryPanel({ tools }: ToolRegistryPanelProps) {
  const [searchValue, setSearchValue] = useState("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("all");
  const [selectedToolName, setSelectedToolName] = useState<string | null>(
    tools[0]?.name ?? null,
  );

  const filteredTools = useMemo(() => {
    const searchToken = normalizeSearch(searchValue);

    return tools.filter(
      (tool) =>
        (riskFilter === "all" || tool.risk === riskFilter) &&
        matchesToolSearch(tool, searchToken),
    );
  }, [riskFilter, searchValue, tools]);

  const selectedTool =
    filteredTools.find((tool) => tool.name === selectedToolName) ??
    filteredTools[0];

  return (
    <SectionCard
      id="tools"
      eyebrow="Tool registry"
      title="Tools the AI planner can propose"
      description="These are the tools available to the planner. The gateway still controls what can run through deterministic policy, approval requirements, and blocking."
    >
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-3">
          <div className="rounded-xl border border-border bg-muted/55 p-3 shadow-sm shadow-primary/5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label className="sr-only" htmlFor="tool-registry-search">
                Search tools
              </label>
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="tool-registry-search"
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Search by tool, category, policy, or owner..."
                  className="h-9 bg-card pr-9 pl-9"
                />
                {searchValue.trim().length > 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="absolute top-1/2 right-1.5 -translate-y-1/2"
                    onClick={() => setSearchValue("")}
                    aria-label="Clear tool search"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground md:shrink-0">
                <span className="font-heading font-semibold text-foreground">
                  {filteredTools.length}
                </span>{" "}
                of {tools.length} tools
              </p>
            </div>

            <div className="mt-3 flex max-w-full gap-2 overflow-x-auto pb-1">
              {RISK_FILTERS.map((filter) => {
                const isActive = riskFilter === filter.value;

                return (
                  <Button
                    key={filter.value}
                    type="button"
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => setRiskFilter(filter.value)}
                    aria-pressed={isActive}
                    className={cn("shrink-0", !isActive && "bg-card")}
                  >
                    {filter.label}
                  </Button>
                );
              })}
            </div>
          </div>

          {filteredTools.length > 0 ? (
            <ToolRegistryTable
              tools={filteredTools}
              selectedToolName={selectedTool?.name ?? null}
              onSelectTool={setSelectedToolName}
            />
          ) : (
            <EmptyState
              title="No tools match the current filters"
              description="Adjust search or risk filters to inspect another part of the registry."
            />
          )}
        </div>

        <ToolDetailPane tool={selectedTool} />
      </div>
    </SectionCard>
  );
}
