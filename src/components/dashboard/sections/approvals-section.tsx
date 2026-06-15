import { ApprovalQueue } from "@/components/approvals/approval-queue";
import { SectionCard } from "@/components/dashboard/section-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { GatewayApprovalItem } from "@/lib/types/gateway";

type ApprovalsSectionProps = {
  approvals: readonly GatewayApprovalItem[];
  onApprove: (decisionId: string) => void;
  onReject: (decisionId: string, note: string) => void;
};

export function ApprovalsSection({
  approvals,
  onApprove,
  onReject,
}: ApprovalsSectionProps) {
  const pendingCount = approvals.filter(
    (approval) => approval.record.status === "pending",
  ).length;

  return (
    <SectionCard
      eyebrow="Approval queue"
      title="Human decisions"
      description="Approval cards update local state only; no tool is executed."
      actions={
        <StatusBadge tone={pendingCount > 0 ? "warning" : "success"} showDot>
          {pendingCount} pending
        </StatusBadge>
      }
      className="max-w-5xl"
    >
      <ApprovalQueue
        approvals={approvals}
        onApprove={onApprove}
        onReject={onReject}
      />
    </SectionCard>
  );
}
