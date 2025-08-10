import Avatar from "./Avatar";

const ChatList = ({ conversation, onClick, isSelected = false }) => {
  const formatFullDateAndTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <li
      onClick={() => onClick()}
      className={`w-full flex gap-3 items-center text-white border-2 rounded-lg px-2 cursor-pointer ${
        isSelected
          ? "bg-blue-500 border-blue-500 "
          : "bg-transparent border-gray-300 "
      }`}
    >
      <Avatar showUnread={true} conversation={conversation} />
      <div className="w-full p-2 flex justify-between gap-6 relative items-center">
        <div className="flex-col gap-3 justify-center items-center">
          <p className="text-left text-sm truncate">
            {conversation.conversationName
              ? conversation.conversationName
              : "Unknown"}
          </p>
          <p className={`text-left truncate text-sm text-white w-[100px]`}>
            {conversation?.lastMessage?.message}
          </p>
        </div>
        <p className={`text-[10px] text-balance text-right text-white`}>
          {formatFullDateAndTime(conversation?.lastMessage?.timestamp)}
        </p>
      </div>
    </li>
  );
};

export default ChatList;
