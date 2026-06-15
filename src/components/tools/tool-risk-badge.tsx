import { ShieldAlert, ShieldCheck, TriangleAlert, XOctagon } from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import type { ToolRisk } from "@/lib/types/tools";

const RISK_LABELS: Record<ToolRisk, string> = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
  blocked: "Blocked",
};

const RISK_TONES: Record<ToolRisk, "success" | "warning" | "high" | "blocked"> =
  {
    low: "success",
    medium: "warning",
    high: "high",
    blocked: "blocked",
  };

const RISK_ICONS = {
  low: ShieldCheck,
  medium: TriangleAlert,
  high: ShieldAlert,
  blocked: XOctagon,
} satisfies Record<ToolRisk, typeof ShieldCheck>;

type ToolRiskBadgeProps = {
  risk: ToolRisk;
};

export function ToolRiskBadge({ risk }: ToolRiskBadgeProps) {
  const Icon = RISK_ICONS[risk];

  return (
    <StatusBadge tone={RISK_TONES[risk]} showDot>
      <Icon className="size-3" aria-hidden="true" />
      {RISK_LABELS[risk]}
    </StatusBadge>
  );
}
