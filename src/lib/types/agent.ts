export type PlannedToolCall = {
  id: string;
  sequence: number;
  toolName: string;
  requestedAction: string;
  inputSummary: string;
};
