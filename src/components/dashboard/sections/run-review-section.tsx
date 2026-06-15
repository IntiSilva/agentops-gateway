"use client";

import { useMemo, useState } from "react";
import {
  Ban,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Eye,
  ListChecks,
  XCircle,
} from "lucide-react";

import { AgentGoalForm } from "@/components/agent/agent-goal-form";
import type { DashboardSection } from "@/components/dashboard/dashboard-sections";
import { MetricCard } from "@/components/dashboard/metric-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import {
  StatusBadge,
  type StatusBadgeTone,
} from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type {
  AgentPlannerResult,
  AgentPlannerScenario,
  AgentPlannerScenarioId,
} from "@/lib/agent-planner/types";
import type {
  ApprovalRecord,
  GatewayDecision,
  GatewayRun,
} from "@/lib/types/gateway";
import type { TraceEvent } from "@/lib/types/trace";
import { cn } from "@/lib/utils";

const DECISION_LABELS: Record<GatewayDecision["status"], string> = {
  allowed: "Allowed",
  requires_approval: "Approval required",
  blocked: "Blocked by policy",
};

const DECISION_TONES: Record<GatewayDecision["status"], StatusBadgeTone> = {
  allowed: "success",
  requires_approval: "warning",
  blocked: "blocked",
};

const REVIEW_LABELS: Record<ApprovalRecord["status"], string> = {
  pending: "Awaiting human review",
  approved: "Approved",
  rejected: "Rejected",
};

const REVIEW_TONES: Record<ApprovalRecord["status"], StatusBadgeTone> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

function getPlannerLabel(plannerResult: AgentPlannerResult): string {
  if (plannerResult.metadata.provider === "openrouter") {
    return "Live AI planner";
  }

  if (plannerResult.metadata.fallbackUsed) {
    return "Mock fallback";
  }

  return "Mock planner";
}

function getProviderLabel(provider: AgentPlannerResult["metadata"]["provider"]) {
  return provider === "openrouter" ? "OpenRouter" : "Mock";
}

function humanReviewLabel(decision: GatewayDecision, record?: ApprovalRecord) {
  if (decision.status === "blocked") {
    return "Blocked by policy";
  }

  if (!decision.approvalRequired) {
    return "No approval needed";
  }

  return record ? REVIEW_LABELS[record.status] : "Awaiting human review";
}

function humanReviewTone(
  decision: GatewayDecision,
  record?: ApprovalRecord,
): StatusBadgeTone {
  if (decision.status === "blocked") {
    return "blocked";
  }

  if (!decision.approvalRequired) {
    return "success";
  }

  return record ? REVIEW_TONES[record.status] : "warning";
}

function isPreviewTraceEvent(event: TraceEvent) {
  return [
    "agent_plan_generated",
    "planner_output_validated",
    "planner_fallback_used",
    "tool_registry_scanned",
    "approval_requested",
    "tool_blocked",
    "approval_resolved",
  ].includes(event.type);
}

function getRowToneClasses(status: GatewayDecision["status"]) {
  if (status === "allowed") {
    return "border-[color:var(--status-success-border)] bg-[linear-gradient(135deg,var(--status-success-bg),var(--card)_42%)]";
  }

  if (status === "requires_approval") {
    return "border-[color:var(--status-warning-border)] bg-[linear-gradient(135deg,var(--status-warning-bg),var(--card)_48%)]";
  }

  return "border-[color:var(--status-blocked-border)] bg-[linear-gradient(135deg,var(--status-blocked-bg),var(--card)_50%)]";
}

type RunReviewRowProps = {
  approvalRecord?: ApprovalRecord;
  decision: GatewayDecision;
  onApprove: (decisionId: string) => void;
  onReject: (decisionId: string, note: string) => void;
};

function RunReviewRow({
  approvalRecord,
  decision,
  onApprove,
  onReject,
}: RunReviewRowProps) {
  const [note, setNote] = useState(approvalRecord?.note ?? "");
  const isApprovalPending =
    decision.approvalRequired && approvalRecord?.status === "pending";

  return (
    <article
      className={cn(
        "grid gap-3 rounded-xl border p-3 shadow-sm shadow-primary/5 transition-colors lg:grid-cols-[1.2fr_1fr_1.15fr] lg:items-stretch",
        getRowToneClasses(decision.status),
      )}
    >
      <div className="min-w-0">
        <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          AI proposed
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold">
            {decision.sequence}
          </span>
          <h3 className="break-all font-mono text-sm font-semibold text-foreground">
            {decision.toolName}
          </h3>
        </div>
        <p className="mt-2 text-sm leading-6 text-foreground/75">
          {decision.requestedAction}
        </p>
        <p className="mt-2 break-words font-mono text-xs leading-5 text-muted-foreground">
          {decision.inputSummary}
        </p>
      </div>

      <div className="min-w-0 rounded-lg border border-border/85 bg-card/70 p-3">
        <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          Gateway verdict
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <StatusBadge tone={DECISION_TONES[decision.status]} showDot>
            {DECISION_LABELS[decision.status]}
          </StatusBadge>
          <StatusBadge tone="neutral">
            {decision.risk} risk
          </StatusBadge>
        </div>
        <p className="mt-2 text-sm leading-6 text-foreground/75">
          {decision.reason}
        </p>
      </div>

      <div
        className={cn(
          "min-w-0 rounded-lg border bg-card/70 p-3",
          decision.approvalRequired
            ? "border-[color:var(--status-warning-border)]"
            : "border-border/85",
        )}
      >
        <p className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
          Human review
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <StatusBadge tone={humanReviewTone(decision, approvalRecord)} showDot>
            {humanReviewLabel(decision, approvalRecord)}
          </StatusBadge>
        </div>

        {decision.approvalRequired ? (
          <div className="mt-3 space-y-2">
            <Textarea
              value={note}
              onChange={(event) => setNote(event.target.value.slice(0, 500))}
              maxLength={500}
              disabled={!isApprovalPending}
              className="min-h-16 bg-card text-sm"
              placeholder="Optional rejection note"
              aria-label={`Rejection note for ${decision.toolName}`}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!isApprovalPending}
                onClick={() => onApprove(decision.id)}
                className="border-[color:var(--status-success-border)] bg-[color:var(--status-success-bg)] text-[color:var(--status-success-text)] hover:bg-[color:var(--status-success-border)]/20"
              >
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!isApprovalPending}
                onClick={() => onReject(decision.id, note)}
                className="border-[color:var(--status-danger-border)] bg-[color:var(--status-danger-bg)] text-[color:var(--status-danger-text)] hover:bg-[color:var(--status-danger-border)]/20"
              >
                <XCircle className="size-3.5" aria-hidden="true" />
                Reject
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {decision.status === "blocked"
              ? "No approval controls are shown because blocked actions cannot proceed."
              : "Allowed actions continue without a human approval step."}
          </p>
        )}
      </div>
    </article>
  );
}

type RunReviewSectionProps = {
  goal: string;
  isGenerating: boolean;
  onApprove: (decisionId: string) => void;
  onGeneratePlan: () => void;
  onGoalChange: (goal: string) => void;
  onReject: (decisionId: string, note: string) => void;
  onResetToSample: () => void;
  onScenarioChange: (scenarioId: AgentPlannerScenarioId) => void;
  onSectionChange: (section: DashboardSection) => void;
  plannerResult: AgentPlannerResult;
  run: GatewayRun;
  scenarios: readonly AgentPlannerScenario[];
  selectedScenarioId: AgentPlannerScenarioId;
};

export function RunReviewSection({
  goal,
  isGenerating,
  onApprove,
  onGeneratePlan,
  onGoalChange,
  onReject,
  onResetToSample,
  onScenarioChange,
  onSectionChange,
  plannerResult,
  run,
  scenarios,
  selectedScenarioId,
}: RunReviewSectionProps) {
  const plannerLabel = getPlannerLabel(plannerResult);
  const approvalsByDecision = useMemo(
    () =>
      new Map(
        run.approvals.map((approval) => [
          approval.decision.id,
          approval.record,
        ]),
      ),
    [run.approvals],
  );
  const approvalsResolved = run.approvals.filter(
    (approval) => approval.record.status !== "pending",
  ).length;
  const allowedActions = run.decisions.filter(
    (decision) => decision.status === "allowed",
  ).length;
  const tracePreview = run.traceEvents.filter(isPreviewTraceEvent).slice(0, 6);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="AI Agent Control Center"
        title="Run Review"
        description="AI proposes actions. The gateway validates and decides. Humans approve sensitive steps. Dangerous actions are blocked."
        actions={
          <>
            <StatusBadge tone="info" showDot>
              {plannerLabel}
            </StatusBadge>
            <StatusBadge tone="success" showDot>
              Deterministic gateway
            </StatusBadge>
          </>
        }
      />

      <SectionCard
        eyebrow="Goal and planner"
        title="Generate a proposed plan"
        description="OpenRouter is the live AI path. Mock fallback keeps the demo usable without an API key or when the live planner fails."
        actions={
          <div className="flex flex-wrap gap-2">
            <StatusBadge
              tone={plannerResult.metadata.fallbackUsed ? "warning" : "info"}
              showDot
            >
              {plannerLabel}
            </StatusBadge>
            <StatusBadge tone="neutral" className="font-mono">
              Provider: {getProviderLabel(plannerResult.metadata.provider)}
            </StatusBadge>
            {plannerResult.metadata.model ? (
              <StatusBadge tone="neutral" className="font-mono">
                Model: {plannerResult.metadata.model}
              </StatusBadge>
            ) : null}
          </div>
        }
      >
        <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
          <AgentGoalForm
            goal={goal}
            isGenerating={isGenerating}
            onGoalChange={onGoalChange}
            onGeneratePlan={onGeneratePlan}
            onResetToSample={onResetToSample}
            onScenarioChange={onScenarioChange}
            plannerLabel={plannerLabel}
            scenarios={scenarios}
            selectedScenarioId={selectedScenarioId}
          />
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Planner metadata
            </p>
            <div className="mt-3 grid gap-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Scenario</span>
                <span className="text-right font-medium text-foreground">
                  {plannerResult.scenarioLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Mode</span>
                <span className="text-right font-mono text-xs font-medium text-foreground">
                  {plannerResult.metadata.mode}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Fallback</span>
                <span className="text-right font-mono text-xs font-medium text-foreground">
                  {plannerResult.metadata.fallbackUsed ? "Used" : "Not used"}
                </span>
              </div>
            </div>
            {isGenerating ? (
              <p className="mt-4 rounded-lg border border-[color:var(--status-info-border)] bg-[color:var(--status-info-bg)] p-3 text-sm leading-6 text-[color:var(--status-info-text)]">
                Generating a new plan. The previous run stays visible until
                validation completes.
              </p>
            ) : plannerResult.metadata.message ||
              plannerResult.metadata.warning ? (
              <p className="mt-4 rounded-lg border border-[color:var(--status-warning-border)] bg-[color:var(--status-warning-bg)] p-3 text-sm leading-6 text-[color:var(--status-warning-text)]">
                {plannerResult.metadata.warning ??
                  plannerResult.metadata.message}
              </p>
            ) : null}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        eyebrow="AI proposed actions -> Gateway verdict -> Human review"
        title="Review the current run"
        description="Each proposed tool call is validated against deterministic policy before any sensitive or dangerous action can proceed."
      >
        <div className="mb-3 hidden grid-cols-[1.2fr_1fr_1.15fr] gap-3 rounded-lg border border-border bg-muted/55 px-3 py-2 lg:grid">
          {["AI proposed action", "Gateway verdict", "Human review"].map(
            (label) => (
              <p
                key={label}
                className="font-heading text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase"
              >
                {label}
              </p>
            ),
          )}
        </div>
        <div className="grid gap-3">
          {run.decisions.map((decision) => (
            <RunReviewRow
              key={decision.id}
              approvalRecord={approvalsByDecision.get(decision.id)}
              decision={decision}
              onApprove={onApprove}
              onReject={onReject}
            />
          ))}
        </div>
      </SectionCard>

      <section
        className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]"
        aria-label="Run summary and trace preview"
      >
        <SectionCard
          eyebrow="Run summary"
          title="Gateway outcome"
          description="The current run separates model intent from gateway control."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <MetricCard
              label="Proposed tool calls"
              value={String(run.decisions.length)}
              detail="AI-generated plan items."
              icon={ListChecks}
              tone="info"
            />
            <MetricCard
              label="Allowed actions"
              value={String(allowedActions)}
              detail="No approval needed."
              icon={CheckCircle2}
              tone="success"
            />
            <MetricCard
              label="Approvals required"
              value={String(run.metrics.approvalsRequested)}
              detail={`${approvalsResolved} approvals resolved locally.`}
              icon={ClipboardCheck}
              tone="warning"
            />
            <MetricCard
              label="Blocked actions"
              value={String(run.metrics.blockedActions)}
              detail="Stopped by deterministic policy."
              icon={Ban}
              tone="danger"
            />
          </div>
          <div className="mt-3 rounded-lg border border-border bg-muted/40 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Clock3
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="text-sm font-medium text-foreground">
                  Planner fallback
                </p>
              </div>
              <StatusBadge
                tone={
                  plannerResult.metadata.fallbackUsed ? "warning" : "success"
                }
                showDot
              >
                {plannerResult.metadata.fallbackUsed
                  ? "Mock fallback used"
                  : "Live path ready"}
              </StatusBadge>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          eyebrow="Trace preview"
          title="Why the run ended this way"
          description="The full trace remains data-driven; this preview keeps the demo path visible."
          actions={
            <Button
              type="button"
              variant="outline"
              className="bg-card"
              onClick={() => onSectionChange("trace")}
            >
              <Eye className="size-3.5" aria-hidden="true" />
              Open full Trace
            </Button>
          }
        >
          <ol className="space-y-3">
            {tracePreview.map((event) => (
              <li
                key={event.id}
                className="rounded-lg border border-border bg-muted/40 p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    tone={
                      event.status === "blocked"
                        ? "blocked"
                        : event.status === "warning"
                          ? "warning"
                          : event.status === "pending"
                            ? "info"
                            : "success"
                    }
                    showDot
                  >
                    {event.status}
                  </StatusBadge>
                  {event.relatedTool ? (
                    <span className="font-mono text-xs text-primary">
                      {event.relatedTool}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm leading-6 text-foreground/75">
                  {event.message}
                </p>
              </li>
            ))}
          </ol>
        </SectionCard>
      </section>
    </div>
  );
}
