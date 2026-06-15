"use client";

import { useState } from "react";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";

import { StatusBadge } from "@/components/dashboard/status-badge";
import { ToolRiskBadge } from "@/components/tools/tool-risk-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ApprovalRecord, GatewayDecision } from "@/lib/types/gateway";

const APPROVAL_LABELS: Record<ApprovalRecord["status"], string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

const APPROVAL_TONES: Record<
  ApprovalRecord["status"],
  "warning" | "success" | "danger"
> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

type ApprovalCardProps = {
  decision: GatewayDecision;
  record: ApprovalRecord;
  onApprove: (decisionId: string) => void;
  onReject: (decisionId: string, note: string) => void;
};

export function ApprovalCard({
  decision,
  onApprove,
  onReject,
  record,
}: ApprovalCardProps) {
  const [note, setNote] = useState(record.note ?? "");
  const isPending = record.status === "pending";
  const textareaId = `approval-note-${decision.id}`;

  return (
    <article className="rounded-xl border border-[color:var(--status-warning-border)] bg-[linear-gradient(135deg,var(--status-warning-bg),var(--card)_60%)] p-4 shadow-sm shadow-primary/5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-lg border border-[color:var(--status-warning-border)] bg-[color:var(--status-warning-bg)] text-[color:var(--status-warning-text)]">
              <Clock3 className="size-4" aria-hidden="true" />
            </span>
            <h3 className="break-all font-mono text-sm font-semibold text-foreground">
              {decision.toolName}
            </h3>
          </div>
          <p className="mt-2 text-sm leading-6 text-foreground/75">
            {decision.reason}
          </p>
        </div>
        <StatusBadge tone={APPROVAL_TONES[record.status]} showDot>
          {APPROVAL_LABELS[record.status]}
        </StatusBadge>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <ToolRiskBadge risk={decision.risk} />
        <StatusBadge tone="warning">Human decision required</StatusBadge>
      </div>

      <div className="mt-4 rounded-lg border border-border bg-card/75 p-3">
        <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          Requested input
        </p>
        <p className="mt-1 break-words font-mono text-xs leading-5 text-foreground/75">
          {decision.inputSummary}
        </p>
      </div>

      <div className="mt-4 space-y-2">
        <label htmlFor={textareaId} className="text-sm font-medium text-foreground">
          Rejection note{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <Textarea
          id={textareaId}
          value={note}
          onChange={(event) => setNote(event.target.value.slice(0, 500))}
          maxLength={500}
          disabled={!isPending}
          className="min-h-20 bg-card text-sm"
          placeholder="Add context for the trace if this action is rejected."
        />
        <p className="text-right text-xs text-muted-foreground">
          {note.length}/500
        </p>
      </div>

      {record.status !== "pending" && record.updatedAt ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Decision recorded at {new Date(record.updatedAt).toLocaleTimeString()}.
        </p>
      ) : null}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          disabled={!isPending}
          onClick={() => onApprove(decision.id)}
          className="border-[color:var(--status-success-border)] bg-[color:var(--status-success-bg)] text-[color:var(--status-success-text)] hover:bg-[color:var(--status-success-border)]/20"
        >
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
          Approve
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!isPending}
          onClick={() => onReject(decision.id, note)}
          className="border-[color:var(--status-danger-border)] bg-[color:var(--status-danger-bg)] text-[color:var(--status-danger-text)] hover:bg-[color:var(--status-danger-border)]/20"
        >
          <XCircle className="size-3.5" aria-hidden="true" />
          Reject
        </Button>
      </div>
    </article>
  );
}
