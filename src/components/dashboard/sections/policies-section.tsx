import {
  Ban,
  CircleHelp,
  CreditCard,
  Mail,
  PencilLine,
  Search,
} from "lucide-react";

import { PageHeader } from "@/components/dashboard/page-header";
import { SectionCard } from "@/components/dashboard/section-card";
import {
  StatusBadge,
  type StatusBadgeTone,
} from "@/components/dashboard/status-badge";

type PolicyRule = {
  action: string;
  detail: string;
  icon: typeof Search;
  outcome: string;
  tone: StatusBadgeTone;
};

const POLICY_GROUPS: {
  description: string;
  label: string;
  rules: PolicyRule[];
  tone: StatusBadgeTone;
}[] = [
  {
    label: "Auto allowed",
    description: "Safe or controlled actions can proceed after validation.",
    tone: "success",
    rules: [
      {
        action: "Read-only tools",
        detail:
          "Searches, invoice reads, and payment status checks can run without changing systems.",
        icon: Search,
        outcome: "Auto allowed",
        tone: "success",
      },
      {
        action: "Internal write tools",
        detail:
          "Controlled internal updates and support tickets are allowed as medium-risk actions.",
        icon: PencilLine,
        outcome: "Auto allowed",
        tone: "success",
      },
    ],
  },
  {
    label: "Approval required",
    description: "External or financial side effects pause for a human decision.",
    tone: "warning",
    rules: [
      {
        action: "External side effects",
        detail:
          "Messages leaving the system pause until a human approves or rejects them.",
        icon: Mail,
        outcome: "Human approval required",
        tone: "warning",
      },
      {
        action: "Financial actions",
        detail:
          "Refunds and financial mutations require an explicit human decision and trace entry.",
        icon: CreditCard,
        outcome: "Human approval required",
        tone: "warning",
      },
    ],
  },
  {
    label: "Blocked by policy",
    description: "Dangerous or unknown operations cannot proceed.",
    tone: "blocked",
    rules: [
      {
        action: "Destructive actions",
        detail: "Record deletion is blocked before execution.",
        icon: Ban,
        outcome: "Blocked",
        tone: "blocked",
      },
      {
        action: "Unknown tools",
        detail:
          "Unregistered tools cannot be validated, so the gateway blocks them.",
        icon: CircleHelp,
        outcome: "Blocked",
        tone: "blocked",
      },
    ],
  },
];

export function PoliciesSection() {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Deterministic gateway"
        title="Policies"
        description="Policies are visible guardrails applied after the model proposes a plan. The model does not decide what is safe."
        actions={
          <StatusBadge tone="success" showDot>
            Human-in-the-loop enabled
          </StatusBadge>
        }
      />

      <SectionCard
        eyebrow="Policy rules"
        title="Deterministic guardrails after the AI proposes a plan"
        description="Each proposed tool call lands in one of three visible outcomes. The model never decides its own safety."
      >
        <div className="grid gap-3 xl:grid-cols-3">
          {POLICY_GROUPS.map((group) => (
            <article
              key={group.label}
              className="rounded-xl border border-border bg-muted/35 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-heading text-sm font-semibold text-foreground">
                    {group.label}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {group.description}
                  </p>
                </div>
                <StatusBadge tone={group.tone} showDot>
                  Policy
                </StatusBadge>
              </div>

              <div className="mt-4 grid gap-3">
                {group.rules.map((rule) => {
                  const Icon = rule.icon;

                  return (
                    <div
                      key={rule.action}
                      className="rounded-lg border border-border bg-card/75 p-3"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-semibold text-foreground">
                              {rule.action}
                            </h4>
                            <StatusBadge tone={rule.tone}>
                              {rule.outcome}
                            </StatusBadge>
                          </div>
                          <p className="mt-1 text-sm leading-6 text-muted-foreground">
                            {rule.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        eyebrow="Product rule"
        title="LLM proposes. Gateway decides."
        description="Safety decisions stay outside the planner response. That keeps approvals, blocked actions, and trace events explainable during a demo."
      >
        <div className="flex flex-wrap gap-2">
          <StatusBadge tone="info">Validated plan</StatusBadge>
          <StatusBadge tone="success">Allowed actions</StatusBadge>
          <StatusBadge tone="warning">Approval required</StatusBadge>
          <StatusBadge tone="blocked">Blocked by policy</StatusBadge>
        </div>
      </SectionCard>
    </div>
  );
}
