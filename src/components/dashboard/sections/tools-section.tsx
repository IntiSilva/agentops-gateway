import { ToolRegistryPanel } from "@/components/tools/tool-registry-panel";
import type { ToolRegistryItem } from "@/lib/types/gateway";

type ToolsSectionProps = {
  tools: readonly ToolRegistryItem[];
};

export function ToolsSection({ tools }: ToolsSectionProps) {
  return <ToolRegistryPanel tools={tools} />;
}
