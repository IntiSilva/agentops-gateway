"use client";

import { EmptyState } from "@/components/dashboard/empty-state";
import { ApprovalCard } from "@/components/approvals/approval-card";
import type { GatewayApprovalItem } from "@/lib/types/gateway";

type ApprovalQueueProps = {
  approvals: readonly GatewayApprovalItem[];
  onApprove: (decisionId: string) => void;
  onReject: (decisionId: string, note: string) => void;
};

export function ApprovalQueue({
  approvals,
  onApprove,
  onReject,
}: ApprovalQueueProps) {
  if (approvals.length === 0) {
    return (
      <EmptyState
        title="No approvals are pending"
        description="The current plan does not contain calls that require a human decision."
      />
    );
  }

  return (
    <div className="grid gap-3">
      {approvals.map((approval) => (
        <ApprovalCard
          key={approval.decision.id}
          decision={approval.decision}
          record={approval.record}
          onApprove={onApprove}
          onReject={onReject}
        />
      ))}
    </div>
  );
}
