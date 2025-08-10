import ConversationContainer from "../../Components/Chat-Components/ConversationContainer";
import ChatList from "../../Components/Chat-Components/ChatList";
import Input from "../../Components/Form-Components/Input";
import { useAuthContext } from "../../Context/useAuthContext";
import { useChatContext } from "../../Context/useChatContext";
import Loading from "../../Components/Universal-Components/Loading";
import ChatContainer from "../../Components/Chat-Components/ChatContainer";
import useSelectedConversation from "../../Store/useSelectedConversation";

import { useEffect, useState } from "react";

function Chat() {
  const { user } = useAuthContext();
  const {
    selectedConversation,
    setSelectedConversation,
    clearSelectedConversation,
  } = useSelectedConversation();

  const [friendId, setFriendId] = useState("");
  const [unread, setUnread] = useState(0);
  const {
    conversations,
    loadingZim,
    loadingConversations,
    addingFriend,
    handleAddFriend,
    handleLogout,
    unreadCountReset,
  } = useChatContext();

  function unreadCount() {
    setUnread(0);
    conversations.map((conv) => {
      setUnread((prev) => prev + conv.unreadMessageCount);
    });
  }

  if (unread > 0) {
    document.title = `Chat App (${unread})`;
  } else {
    document.title = "Chat App";
  }
  useEffect(unreadCount, [conversations]);

  return (
    <>
      <div className=" w-[85vw] flex justify-between h-[80vh] overflow-x-hidden relative rounded-lg backdrop-blur-sm bg-gray-900/26 border border-white/30 shadow-xl">
        <div
          id="left"
          className="h-full w-[27%] relative p-6 border-r-2 border-gray-200 flex flex-col gap-6"
        >
          <div className="w-full flex items-center justify-center gap-x-24 border-b-2 border-gray-200 pb-5">
            <img src="/logo.png" className="w-[55%]" alt="logo" />
          </div>
          <div className="w-full flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <Input
                type={`text`}
                value={friendId.trim()}
                onChange={(event) => setFriendId(event.target.value)}
                placeholder={"Add new friend"}
                textColor={"text-white"}
                onKeyDown={(event) => {
                  event.key === "Enter" &&
                    !event.shiftKey &&
                    handleAddFriend(friendId, setFriendId);
                }}
              />
              <button
                onClick={() => handleAddFriend(friendId, setFriendId)}
                disabled={addingFriend}
                className={`px-8 py-2.5 bg-blue-500 rounded-lg text-white cursor-pointer hover:bg-blue-600 disabled:bg-blue-600 disabled:hover:bg-blue-700`}
              >
                Add
              </button>
            </div>
            {loadingConversations || loadingZim ? (
              <Loading />
            ) : conversations.length > 0 ? (
              <ConversationContainer>
                {conversations.map((conv) => {
                  return (
                    <ChatList
                      key={conv.conversationID}
                      conversation={conv}
                      isSelected={
                        selectedConversation?.conversationID ===
                        conv.conversationID
                      }
                      onClick={() => {
                        clearSelectedConversation();
                        setSelectedConversation(conv);
                        unreadCountReset(
                          selectedConversation.conversationID,
                          conv.conversationID
                        );
                      }}
                    />
                  );
                })}
              </ConversationContainer>
            ) : (
              <p className="text-center py-12 text-xl text-white">
                No converastions found
              </p>
            )}
          </div>
          <div className="text-sm w-[90%] absolute left-5 bottom-3  text-center text-white">
            <button
              onClick={handleLogout}
              className="w-full mb-2 py-2.5 bg-blue-500 rounded-lg text-white cursor-pointer hover:bg-blue-600 shadow-sm"
            >
              Logout
            </button>
            <p>
              {user?.name} : {user?.$id}
            </p>
          </div>
        </div>
        {Object.keys(selectedConversation).length > 0 && (
          <div id="center" className="w-[73%]">
            <ChatContainer />
          </div>
        )}
      </div>
    </>
  );
}

export default Chat;
