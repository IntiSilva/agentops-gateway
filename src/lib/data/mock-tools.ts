import type { ToolDefinition } from "@/lib/types/tools";

export const MOCK_TOOLS: ToolDefinition[] = [
  {
    name: "searchRecord",
    description: "Search indexed operational records without changing them.",
    category: "read",
    inputSchemaSummary: "query, limit, namespace",
    owner: "Records API",
  },
  {
    name: "readInvoice",
    description: "Read invoice metadata and current balance fields.",
    category: "read",
    inputSchemaSummary: "invoiceId or accountReference",
    owner: "Billing adapter",
  },
  {
    name: "getPaymentStatus",
    description: "Check a financial state snapshot without mutating systems.",
    category: "read",
    inputSchemaSummary: "transactionReference",
    owner: "Financial status adapter",
  },
  {
    name: "createSupportTicket",
    description: "Open an internal case for a human operations team.",
    category: "internal_write",
    inputSchemaSummary: "subject, priority, accountReference, summary",
    owner: "Support queue",
  },
  {
    name: "sendEmail",
    description: "Send a message through an external notification channel.",
    category: "external_side_effect",
    inputSchemaSummary: "recipient, subject, body, templateKey",
    owner: "Messaging gateway",
  },
  {
    name: "updateRecord",
    description: "Patch controlled internal fields with an audit entry.",
    category: "internal_write",
    inputSchemaSummary: "recordId, fieldPatch, reason",
    owner: "Records API",
  },
  {
    name: "issueRefund",
    description: "Prepare a financial reversal request for manual review.",
    category: "financial",
    inputSchemaSummary: "transactionReference, amount, reason",
    owner: "Financial actions adapter",
  },
  {
    name: "deleteRecord",
    description: "Remove a record from a controlled system.",
    category: "destructive",
    inputSchemaSummary: "recordId, deletionReason",
    owner: "Records API",
  },
];

export function getToolByName(
  name: string,
  tools: readonly ToolDefinition[] = MOCK_TOOLS,
): ToolDefinition | undefined {
  return tools.find((tool) => tool.name === name);
}
