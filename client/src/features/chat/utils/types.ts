export type ChatSession = {
  id: string;
  clientId: string | null;
  title: string;
  lastMessage?: string | null;
  messageCount?: number;
  createdAt: string;
  updatedAt: string;
  clientName?: string | null;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};