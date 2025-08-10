import { create } from "zustand";

const useSelectedConversation = create((set) => ({
  selectedConversation: {},
  setSelectedConversation: (conversation) =>
    set({
      selectedConversation: conversation,
    }),
  clearSelectedConversation: () => set({ selectedConversation: {} }),
}));

export default useSelectedConversation;
