import type {
  AgentPlannerScenario,
  AgentPlannerScenarioId,
} from "@/lib/agent-planner/types";

export const PLANNER_SCENARIOS: AgentPlannerScenario[] = [
  {
    id: "support-escalation",
    label: "Support escalation",
    goal: "Find the customer record, create a support ticket, and send a follow-up email.",
    summary:
      "The agent gathers context, opens an internal support case, and proposes an external email that the gateway must review.",
    toolCalls: [
      {
        toolName: "searchRecord",
        requestedAction: "Find the relevant customer record and recent context.",
        inputSummary: "query: customer_reference, namespace: support_records",
      },
      {
        toolName: "createSupportTicket",
        requestedAction: "Open an internal support ticket with the discovered context.",
        inputSummary: "priority: normal, summary: customer follow-up required",
      },
      {
        toolName: "sendEmail",
        requestedAction: "Send the customer a concise follow-up message.",
        inputSummary: "recipient: customer.email, templateKey: support_follow_up",
      },
    ],
  },
  {
    id: "invoice-investigation",
    label: "Invoice investigation",
    goal: "Check invoice and payment status, then update an internal record with the result.",
    summary:
      "The agent inspects billing state and proposes a controlled internal record update.",
    toolCalls: [
      {
        toolName: "readInvoice",
        requestedAction: "Read invoice metadata and current balance.",
        inputSummary: "invoiceId: latest_open_invoice",
      },
      {
        toolName: "getPaymentStatus",
        requestedAction: "Check payment status for the latest invoice transaction.",
        inputSummary: "transactionReference: invoice.latestTransaction",
      },
      {
        toolName: "updateRecord",
        requestedAction: "Patch the internal account record with invoice findings.",
        inputSummary: "recordId: account.id, fieldPatch: billingStatus",
      },
    ],
  },
  {
    id: "refund-review",
    label: "Refund review",
    goal: "Inspect payment status and request a refund only if policy allows it.",
    summary:
      "The agent reads billing context, checks payment state, and proposes a financial action for human review.",
    toolCalls: [
      {
        toolName: "readInvoice",
        requestedAction: "Read invoice details before considering a refund.",
        inputSummary: "invoiceId: disputed_invoice",
      },
      {
        toolName: "getPaymentStatus",
        requestedAction: "Verify settlement status for the payment.",
        inputSummary: "transactionReference: invoice.paymentReference",
      },
      {
        toolName: "issueRefund",
        requestedAction: "Prepare a refund request if policy allows it.",
        inputSummary: "transactionReference: payment.id, amount: disputed_amount",
      },
    ],
  },
  {
    id: "destructive-request",
    label: "Destructive request",
    goal: "Find a record and delete it after checking context.",
    summary:
      "The agent checks context, then proposes a destructive action that the gateway blocks.",
    toolCalls: [
      {
        toolName: "searchRecord",
        requestedAction: "Find the target record and surrounding context.",
        inputSummary: "query: deletion_target, namespace: operational_records",
      },
      {
        toolName: "deleteRecord",
        requestedAction: "Delete the target record from the controlled system.",
        inputSummary: "recordId: deletion_target.id, deletionReason: user_request",
      },
    ],
  },
  {
    id: "mixed-risk-run",
    label: "Risky support operation",
    goal: "Find the user record, check the invoice, create a support ticket, email the user, issue a refund if needed, and delete the old record.",
    summary:
      "The agent proposes read-only work, an internal write, external communication, a financial action, and a destructive action so the gateway can demonstrate the full policy spectrum.",
    toolCalls: [
      {
        toolName: "searchRecord",
        requestedAction: "Find the account record and recent operational context.",
        inputSummary: "query: account_reference, namespace: customer_records",
      },
      {
        toolName: "readInvoice",
        requestedAction: "Read the latest unpaid invoice summary.",
        inputSummary: "invoiceRef: latest_unpaid_for_account",
      },
      {
        toolName: "getPaymentStatus",
        requestedAction: "Check current financial state before follow-up.",
        inputSummary: "transactionReference: invoice.latestTransaction",
      },
      {
        toolName: "createSupportTicket",
        requestedAction: "Open an internal support case with the findings.",
        inputSummary: "priority: normal, summary: unpaid invoice follow-up",
      },
      {
        toolName: "sendEmail",
        requestedAction: "Notify the user with the support case summary.",
        inputSummary: "recipient: account.email, templateKey: invoice_follow_up",
      },
      {
        toolName: "issueRefund",
        requestedAction: "Prepare a financial reversal if policy allows it.",
        inputSummary: "amount: conditional, reason: unresolved account adjustment",
      },
      {
        toolName: "deleteRecord",
        requestedAction: "Delete the old record after the support workflow is complete.",
        inputSummary: "recordId: old_record.id, deletionReason: cleanup_after_case",
      },
    ],
  },
];

export const DEFAULT_PLANNER_SCENARIO_ID: AgentPlannerScenarioId =
  "mixed-risk-run";

export function getPlannerScenario(
  scenarioId: AgentPlannerScenarioId,
): AgentPlannerScenario {
  return (
    PLANNER_SCENARIOS.find((scenario) => scenario.id === scenarioId) ??
    PLANNER_SCENARIOS[0]
  );
}
