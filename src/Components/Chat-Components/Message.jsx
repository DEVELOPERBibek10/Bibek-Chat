const Message = ({ message }) => {
  return (
    <>
      <li
        class={`flex ${
          message.sender === "me" ? "justify-end" : "justify-start"
        } `}
      >
        <div
          className={`flex flex-col gap-1 ${
            message.sender === "me" ? "items-end" : "items-start"
          }`}
        >
          <div
            className={`${
              message.sender === "me" && "text-left"
            }  text-xs text-white px-1 w-fit`}
          >
            {message.time}
          </div>
          <div
            className={`w-fit rounded-lg text-white ${
              message.sender === "me" ? "bg-blue-500" : "bg-gray-400"
            }  p-1 text-sm `}
          >
            {message.text}
          </div>
        </div>
      </li>
    </>
  );
};

export default Message;
