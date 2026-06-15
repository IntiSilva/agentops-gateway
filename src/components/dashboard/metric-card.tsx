import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type MetricCardTone = "neutral" | "success" | "warning" | "danger" | "info";

const ICON_TONE_CLASSES: Record<MetricCardTone, string> = {
  neutral:
    "border-[color:var(--status-neutral-border)] bg-[color:var(--status-neutral-bg)] text-[color:var(--status-neutral-text)]",
  success:
    "border-[color:var(--status-success-border)] bg-[color:var(--status-success-bg)] text-[color:var(--status-success-text)]",
  warning:
    "border-[color:var(--status-warning-border)] bg-[color:var(--status-warning-bg)] text-[color:var(--status-warning-text)]",
  danger:
    "border-[color:var(--status-danger-border)] bg-[color:var(--status-danger-bg)] text-[color:var(--status-danger-text)]",
  info: "border-[color:var(--status-info-border)] bg-[color:var(--status-info-bg)] text-[color:var(--status-info-text)]",
};

type MetricCardProps = {
  detail: string;
  icon: LucideIcon;
  label: string;
  tone?: MetricCardTone;
  value: string;
};

export function MetricCard({
  detail,
  icon: Icon,
  label,
  tone = "neutral",
  value,
}: MetricCardProps) {
  return (
    <article className="min-h-32 rounded-xl border border-border/90 bg-card/95 p-4 shadow-sm shadow-primary/5 transition-colors hover:border-primary/25">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
            {label}
          </p>
          <p className="mt-2 break-words font-heading text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex size-9 shrink-0 items-center justify-center rounded-lg border",
            ICON_TONE_CLASSES[tone],
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-sm leading-5 text-muted-foreground">{detail}</p>
    </article>
  );
}
