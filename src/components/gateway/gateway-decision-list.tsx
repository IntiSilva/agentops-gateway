import { GatewayDecisionCard } from "@/components/gateway/gateway-decision-card";
import type { GatewayDecision } from "@/lib/types/gateway";

type GatewayDecisionListProps = {
  decisions: readonly GatewayDecision[];
};

export function GatewayDecisionList({ decisions }: GatewayDecisionListProps) {
  return (
    <div className="grid gap-3">
      {decisions.map((decision) => (
        <GatewayDecisionCard key={decision.id} decision={decision} />
      ))}
    </div>
  );
}
