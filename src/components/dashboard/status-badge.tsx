import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type StatusBadgeTone =
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "high"
  | "blocked";

const TONE_CLASSES: Record<StatusBadgeTone, string> = {
  neutral:
    "border-[color:var(--status-neutral-border)] bg-[color:var(--status-neutral-bg)] text-[color:var(--status-neutral-text)]",
  success:
    "border-[color:var(--status-success-border)] bg-[color:var(--status-success-bg)] text-[color:var(--status-success-text)]",
  warning:
    "border-[color:var(--status-warning-border)] bg-[color:var(--status-warning-bg)] text-[color:var(--status-warning-text)]",
  danger:
    "border-[color:var(--status-danger-border)] bg-[color:var(--status-danger-bg)] text-[color:var(--status-danger-text)]",
  info: "border-[color:var(--status-info-border)] bg-[color:var(--status-info-bg)] text-[color:var(--status-info-text)]",
  high: "border-[color:var(--status-high-border)] bg-[color:var(--status-high-bg)] text-[color:var(--status-high-text)]",
  blocked:
    "border-[color:var(--status-blocked-border)] bg-[color:var(--status-blocked-bg)] text-[color:var(--status-blocked-text)]",
};

const DOT_CLASSES: Record<StatusBadgeTone, string> = {
  neutral: "bg-[color:var(--status-neutral-dot)]",
  success: "bg-[color:var(--status-success-dot)]",
  warning: "bg-[color:var(--status-warning-dot)]",
  danger: "bg-[color:var(--status-danger-dot)]",
  info: "bg-[color:var(--status-info-dot)]",
  high: "bg-[color:var(--status-high-dot)]",
  blocked: "bg-[color:var(--status-blocked-dot)]",
};

type StatusBadgeProps = {
  children: ReactNode;
  className?: string;
  showDot?: boolean;
  tone?: StatusBadgeTone;
};

export function StatusBadge({
  children,
  className,
  showDot = false,
  tone = "neutral",
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.72rem] font-semibold leading-none whitespace-nowrap shadow-sm shadow-background/25",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {showDot ? (
        <span className={cn("size-1.5 rounded-full", DOT_CLASSES[tone])} />
      ) : null}
      {children}
    </span>
  );
}
