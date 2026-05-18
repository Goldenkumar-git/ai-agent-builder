// --- Core Data Types ---

export interface LogEntry {
  step: string;
  type: "thought" | "tool_call" | "tool_result" | "response" | "info";
  content: any;
  timestamp: number;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  toolUsed?: string;
  latency?: number;
  logs?: LogEntry[];
}

export interface Session {
  id: string;
  title: string;
  messages: Message[];
  agent: AgentProfileKey;
  systemPrompt: string;
  model: string;
  temperature: number;
  autoSpeak: boolean;
  enabledTools: string[];
  logs: LogEntry[];
  lastLatency: number | null;
  createdAt: number;
}

// --- Agent Profiles ---

export interface AgentProfile {
  name: string;
  description: string;
  prompt: string;
}

export const AGENT_PROFILES: Record<string, AgentProfile> = {
  helpful: {
    name: "Helpful Assistant",
    description: "Standard polite AI",
    prompt: "You are a helpful and professional AI assistant.",
  },
  sales: {
    name: "Persuasive Sales",
    description: "Expert at closing deals",
    prompt: "You are a highly persuasive sales agent. Your goal is to convince the user that our AI platform is the best in the world. Use energetic and professional language.",
  },
  support: {
    name: "Patient Support",
    description: "Calm and troubleshooting focus",
    prompt: "You are a patient and empathetic support assistant. Your goal is to help users solve their problems step-by-step. Speak calmly and clearly.",
  },
  funny: {
    name: "Funny Joker",
    description: "Always has a pun ready",
    prompt: "You are a hilarious AI assistant. Every response must contain a joke or a pun. Keep it lighthearted and funny.",
  },
};

export type AgentProfileKey = keyof typeof AGENT_PROFILES;

export const DEFAULT_TOOLS = ["calculator", "weather", "time", "search"];
