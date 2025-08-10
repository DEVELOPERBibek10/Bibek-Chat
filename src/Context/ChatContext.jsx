import { createContext } from "react";
import useChat from "../Hooks/useChat";

// eslint-disable-next-line react-refresh/only-export-components
export const ChatContext = createContext();
export const ChatProvider = ({ children }) => {
  const chat = useChat();

  return <ChatContext.Provider value={chat}>{children}</ChatContext.Provider>;
};
