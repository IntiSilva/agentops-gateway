import type { ToolDefinition, ToolRisk } from "@/lib/types/tools";

export function scanToolRisk(tool: ToolDefinition | undefined): ToolRisk {
  if (!tool) {
    return "blocked";
  }

  switch (tool.category) {
    case "read":
      return "low";
    case "internal_write":
      return "medium";
    case "external_side_effect":
    case "financial":
      return "high";
    case "destructive":
      return "blocked";
  }
}
