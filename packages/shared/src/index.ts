export type AIProvider = "openai" | "anthropic" | "gemini";

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type ChatRequest = {
  messages: ChatMessage[];
  provider?: AIProvider;
  model?: string;
};

export type AgentTaskStatus = "pending" | "planning" | "running" | "paused" | "completed" | "failed" | "cancelled";

export type AgentTask = {
  id: string;
  objective: string;
  status: AgentTaskStatus;
  requiresApproval: boolean;
};
