import { SectionCard } from "@/components/dashboard/section-card";
import { GatewayDecisionList } from "@/components/gateway/gateway-decision-list";
import type { GatewayDecision } from "@/lib/types/gateway";

type DecisionsSectionProps = {
  decisions: readonly GatewayDecision[];
};

export function DecisionsSection({ decisions }: DecisionsSectionProps) {
  return (
    <SectionCard
      eyebrow="Gateway decisions"
      title="Policy decisions for the planned calls"
      description="Each planned tool call is validated against the registry, risk scanner, and deterministic policy engine."
    >
      <GatewayDecisionList decisions={decisions} />
    </SectionCard>
  );
}
