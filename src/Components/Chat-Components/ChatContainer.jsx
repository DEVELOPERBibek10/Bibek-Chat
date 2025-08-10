import { useEffect, useRef, useState } from "react";
import useSelectedConversation from "../../Store/useSelectedConversation";
import Input from "../Form-Components/Input";
import Avatar from "./Avatar";
import {
  onReceiveMessage,
  queryHistoryMessage,
  sendTextMessage,
} from "../../Services/ZimServices";
import { toast } from "react-toastify";
import Message from "./Message";
import { useAuthContext } from "../../Context/useAuthContext";
import { useChatContext } from "../../Context/useChatContext";
import EmojiPicker from "emoji-picker-react";

const ChatContainer = () => {
  const selectedConversation = useSelectedConversation(
    (state) => state.selectedConversation
  );

  const { user } = useAuthContext();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const chatBodyRef = useRef(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const { handleDeleteFriend } = useChatContext();

  useEffect(() => {
    if (!Object.keys(selectedConversation).length) {
      return;
    }

    const loadMessages = async () => {
      setMessages([]);
      try {
        const response = await queryHistoryMessage({
          conversationID: selectedConversation.conversationID,
          conversationType: selectedConversation.conversationType,
        });
        setMessages(response.messageList || []);
      } catch (err) {
        console.error("Failed to load messages: ", err);
        toast.error(`Failed to load messages`);
      }
    };

    loadMessages();
  }, [selectedConversation, selectedConversation.conversationID]);

  useEffect(() => {
    if (!selectedConversation) return;

    const currentListener = onReceiveMessage(
      ({ messageList, fromConversationID }) => {
        if (fromConversationID === selectedConversation.conversationID) {
          setMessages((prev) => [...prev, ...messageList]);
        }
      }
    );
    return currentListener;
  }, [selectedConversation, selectedConversation.conversationID]);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTo({
        top: chatBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || !Object.keys(selectedConversation).length) return;
    try {
      const message = await sendTextMessage(
        selectedConversation.conversationID,
        0,
        inputText
      );
      setMessages((prev) => [...prev, message]);
      setInputText("");
    } catch (err) {
      console.error("Failed to send message", err);
      toast.error("Failed to send message");
    }
  };

  const formatTime = (timestamp) => {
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
    <>
      <div className="w-full flex flex-col relative h-full">
        <div
          id="Chat-Header"
          className="w-[75%] flex items-center fixed z-10 shadow-xs top-0 gap-[765px] border-b-2 border-gray-200"
        >
          <div className="px-4 py-2 flex items-center gap-2">
            <Avatar showUnread={false} conversation={selectedConversation} />
            <p className="text-lg text-white whitespace-nowrap">
              {selectedConversation.conversationName}
            </p>
          </div>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center justify-center absolute right-12 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={24}
              height={24}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-ellipsis-vertical-icon lucide-ellipsis-vertical"
            >
              <circle cx={12} cy={12} r={1} />
              <circle cx={12} cy={5} r={1} />
              <circle cx={12} cy={19} r={1} />
            </svg>
          </button>
          <div
            className={`backdrop-blur-xs bg-gray-600/8 shadow-lg text-white ${
              showMenu
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none"
            } absolute top-16 right-8 flex flex-col justify-center gap-1 p-2.5 transition-all ease-linear duration-150 rounded-xl overflow-clip`}
          >
            <p className="">UserID: {selectedConversation.conversationID}</p>
            <button
              onClick={() => {
                handleDeleteFriend(selectedConversation.conversationID);
              }}
              className="cursor-pointer hover:backdrop-blur-xs hover:bg-gray-600/32 transition ease-linear duration-150 p-1 rounded-lg overflow-clip"
            >
              Delete Conversation
            </button>
          </div>
        </div>
        <div
          id="Chat-Body"
          ref={chatBodyRef}
          className="flex-1 mt-16 mb-24 px-5 overflow-y-auto flex flex-col gap-4 scrollbar-thin [&::-webkit-scrollbar]:hidden"
        >
          {messages.map((msg) => {
            return (
              <Message
                key={msg.messageID}
                message={{
                  text: msg.message,
                  time: formatTime(msg.timestamp),
                  sender: msg.senderUserID === user.$id ? "me" : "other",
                }}
              />
            );
          })}
        </div>
        <div className="fixed bottom-0 w-[73%] h-[80px] pl-6 flex items-center justify-center gap-4">
          <Input
            name="Chat"
            type="text"
            value={inputText}
            required={true}
            textColor={"text-white"}
            onChange={(event) => {
              setInputText(event.target.value);
              emojiOpen && setEmojiOpen(false);
            }}
            onKeyDown={(event) => {
              event.key === "Enter" && !event.shiftKey && handleSend();
              emojiOpen && setEmojiOpen(false);
            }}
          />
          <div className="relative">
            <div className="absolute right-6 bottom-16">
              <EmojiPicker
                open={emojiOpen}
                className="transition-all ease-in-out duration-150"
                height={400}
                onEmojiClick={(event) => {
                  setInputText((prev) => prev + event.emoji);
                }}
              />
            </div>
            <button
              onClick={() => setEmojiOpen(!emojiOpen)}
              className="cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={40}
                height={40}
                viewBox="0 0 25 25"
                fill="none"
                stroke="#fff"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-smile-icon lucide-smile"
              >
                <circle cx={12} cy={12} r={10} />
                <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                <line x1={9} x2="9.01" y1={9} y2={9} />
                <line x1={15} x2="15.01" y1={9} y2={9} />
              </svg>
            </button>
          </div>
          <button
            onClick={() => {
              handleSend();
              emojiOpen && setEmojiOpen(false);
            }}
            className="bg-blue-500 p-2.5 rounded-full shadow-md cursor-pointer mr-4"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={24}
              height={24}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#fff"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-send-icon lucide-send"
            >
              <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
              <path d="m21.854 2.147-10.94 10.939" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
};

export default ChatContainer;
