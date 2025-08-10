import { useChatContext } from "../../Context/useChatContext";

const Avatar = ({ conversation, showUnread }) => {
  const { unreadCountReset } = useChatContext();

  return (
    <>
      <div className="h-10 w-10 rounded-full relative border-1 border-gray-100 text-white flex items-center justify-center px-4">
        {conversation.conversationName
          ? String(conversation.conversationName).slice(0, 1).toUpperCase()
          : "U"}
        {showUnread &&
          Number(conversation.unreadMessageCount) > 0 &&
          unreadCountReset() && (
            <div className="h-4 w-4 bg-red-500 rounded-full absolute -top-1.5 -right-1.5 text-xs text-center text-white">
              {conversation.unreadMessageCount}
            </div>
          )}
      </div>
    </>
  );
};

export default Avatar;
