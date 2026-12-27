import { createContext, useContext } from "react";

export type PendingChatClient = { id: string; displayName: string };

type ChatContextValue = {
  openChatWithClient: (client: PendingChatClient) => void;
};

export const ChatContext = createContext<ChatContextValue>({
  openChatWithClient: () => {},
});

export const useChatLauncher = () => useContext(ChatContext);