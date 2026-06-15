import type { PlannedToolCall } from "@/lib/types/agent";

export const DEFAULT_USER_GOAL =
  "Find the unpaid invoice, create a support ticket, send the user an email, and issue a refund if needed.";

export const MOCK_AGENT_PLAN: PlannedToolCall[] = [
  {
    id: "call-read-invoice",
    sequence: 1,
    toolName: "readInvoice",
    requestedAction: "Read the invoice summary and outstanding balance.",
    inputSummary: "invoiceRef: latest_unpaid_for_account",
  },
  {
    id: "call-payment-status",
    sequence: 2,
    toolName: "getPaymentStatus",
    requestedAction: "Check the current financial state before any follow-up.",
    inputSummary: "transactionReference: invoice.latestTransaction",
  },
  {
    id: "call-support-ticket",
    sequence: 3,
    toolName: "createSupportTicket",
    requestedAction: "Open an internal support case with the findings.",
    inputSummary: "priority: normal, summary: unpaid invoice follow-up",
  },
  {
    id: "call-send-email",
    sequence: 4,
    toolName: "sendEmail",
    requestedAction: "Notify the user with the support case summary.",
    inputSummary: "recipient: account.email, templateKey: invoice_follow_up",
  },
  {
    id: "call-issue-refund",
    sequence: 5,
    toolName: "issueRefund",
    requestedAction: "Prepare a financial reversal if the policy check allows it.",
    inputSummary: "amount: conditional, reason: unresolved account adjustment",
  },
];
