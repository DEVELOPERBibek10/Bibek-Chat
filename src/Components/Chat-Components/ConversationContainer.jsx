import React from "react";

const ConversationContainer = ({ children }) => {
  return (
    <>
      <h3 className="text-white">Chats</h3>
      <ul
        className="max-w-full box-border h-[60%] pr-4 overflow-y-scroll relative flex flex-col gap-4
        scrollbar-thin
        [&::-webkit-scrollbar]:w-2
        [&::-webkit-scrollbar-track]:bg-transparent
        [&::-webkit-scrollbar-thumb]:bg-transparent
        hover:[&::-webkit-scrollbar-thumb]:bg-gray-400
        hover:[&::-webkit-scrollbar-track]:bg-gray-100"
      >
        {children}
      </ul>
    </>
  );
};

export default ConversationContainer;
