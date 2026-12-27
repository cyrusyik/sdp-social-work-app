import { apiFetch } from "@/lib/api";
import type { ChatMessage, ChatSession } from "./types";

export const listChatSessions = async (): Promise<ChatSession[]> => {
  const res = await apiFetch("/chat/sessions");
  return res.json();
};

export const createChatSession = async (
  title?: string,
): Promise<ChatSession> => {
  const res = await apiFetch("/chat/sessions", {
    method: "POST",
    body: JSON.stringify({ title }),
  });
  return res.json();
};

export const listChatMessages = async (
  sessionId: string,
): Promise<ChatMessage[]> => {
  const res = await apiFetch(`/chat/sessions/${sessionId}/messages`);
  return res.json();
};

export const sendChatMessage = async (
  sessionId: string,
  content: string,
): Promise<{
  sessionTitle: string;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}> => {
  const res = await apiFetch(`/chat/sessions/${sessionId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
  return res.json();
};

export const deleteChatSession = async (sessionId: string): Promise<void> => {
  await apiFetch(`/chat/sessions/${sessionId}`, {
    method: "DELETE",
  });
};

export const updateChatSessionClient = async (
  sessionId: string,
  clientId: string | null,
): Promise<{id: string; clientId: string | null; clientName: string | null}> => {
  const res = await apiFetch(`/chat/sessions/${sessionId}`, {
    method: "PATCH",
    body: JSON.stringify({ clientId }),
  });
  return res.json();
}