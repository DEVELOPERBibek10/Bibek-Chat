import { ZIM } from "zego-zim-web";
import useSelectedConversation from "../Store/useSelectedConversation";

let zimInstance = null;

export const initZIM = (appID) => {
  if (!zimInstance) {
    zimInstance = ZIM.create({ appID });
  }
  return zimInstance;
};

export const loginZIM = async ({ appID, userID, userName, token }) => {
  const zim = initZIM(appID);

  try {
    await zim.login(
      {
        userID: userID,
        userName: userName,
      },
      token
    );

    return zim;
  } catch (err) {
    console.error("ZEGOCLOUD login failed:", err);
    throw err;
  }
};

export const logoutZIM = async () => {
  if (zimInstance) {
    await zimInstance.logout();
  }
};

export const fetchConversations = async () => {
  if (!zimInstance) {
    throw new Error(
      "ZIM instance not initialized or user is not logged in. Please login first."
    );
  }

  try {
    const result = await zimInstance.queryConversationList({
      count: 20,
      nextConversation: null,
    });
    return result.conversationList || [];
  } catch (err) {
    console.error("Failed to fetch conversation list:", err);
    throw err;
  }
};

export const queryMessages = async (
  messageSeqs,
  conversationID,
  conversationType
) => {
  if (!zimInstance) {
    throw new Error("ZIM instance not initialized");
  }

  try {
    const result = await zimInstance.queryMessages(
      messageSeqs,
      conversationID,
      conversationType
    );
    return result.messageList || [];
  } catch (error) {
    console.error("Failed to query messages:", error);
    throw error;
  }
};

export const watchTokenExpiry = (getToken, userID) => {
  if (!zimInstance) return () => {};

  const tokenExpiryListener = async (zim, seconds) => {
    console.log(`Token will expire in ${seconds} seconds, renewing...`);
    try {
      const newToken = await getToken(userID);
      await zim.renewToken(newToken);
    } catch (err) {
      console.error("Token renewal failed:", err);
    }
  };

  zimInstance.on("tokenWillExpire", tokenExpiryListener);

  return () => {
    zimInstance.off("tokenWillExpire", tokenExpiryListener);
  };
};

export const addFriendZIM = async (userID, config = {}) => {
  if (!zimInstance) throw new Error("ZIM not initialized");

  try {
    const result = await zimInstance.addFriend(userID, config);
    return result;
  } catch (error) {
    console.error("Add friend error:", {
      code: error.code,
      message: error.message,
      userID,
    });
    throw error;
  }
};

export const deleteFriendZIM = async (userID, config = { isTwoWay: 1 }) => {
  if (!zimInstance) {
    throw new Error("ZIM instance is not initialized or user is not logged in");
  }
  try {
    const result = await zimInstance.deleteFriends([userID], config);

    return result;
  } catch (error) {
    console.error("Failed to delete friend:", error);
    throw error;
  }
};

export const deleteConversationZIM = async (
  conversationID,
  conversationType = 0
) => {
  if (!zimInstance) {
    throw new Error("ZIM instance not initialized or user is not logged in");
  }

  try {
    const result = await zimInstance.deleteConversation(
      conversationID,
      Number(conversationType)
    );

    return result;
  } catch (error) {
    console.error("Failed to delete conversation:", error);
    throw error;
  }
};

export const queryHistoryMessage = async ({
  conversationID,
  conversationType,
  count = 100,
  nextMessage = null,
  reverse = 1,
}) => {
  if (!zimInstance) {
    throw new Error("ZIM instance not initialized. Please login first.");
  }

  try {
    const result = await zimInstance.queryHistoryMessage(
      String(conversationID).trim(),
      0,
      {
        count: Math.min(Math.max(count, 1), 100),
        reverse,
        nextMessage,
      }
    );

    return {
      messageList: result.messageList || [],
      nextMessage: result.nextMessage || null,
      hasMore: !!result.nextMessage,
    };
  } catch (error) {
    console.error("Query failed for:", {
      conversationID,
      conversationType,
      error: error.message,
    });
    throw error;
  }
};

export const watchConversationList = (setConversations, setLoading) => {
  if (!zimInstance) return () => {};

  const initialFetch = async () => {
    try {
      if (setLoading) setLoading(true);
      const initialList = await fetchConversations();
      setConversations(initialList);
    } catch (error) {
      console.error("Failed initial conversation fetch:", error);
    } finally {
      if (setLoading) setLoading(false);
    }
  };

  initialFetch();

  const handler = async (zim, eventData) => {
    try {
      if (setLoading) setLoading(true);
      let updatedConversations;
      if (eventData && eventData.conversationList) {
        ``;
        updatedConversations = eventData.conversationList;
      } else {
        updatedConversations = await fetchConversations();
      }
      setConversations(updatedConversations);
    } catch (error) {
      console.error("Failed to update conversations:", error);
    } finally {
      if (setLoading) setLoading(false);
    }
  };

  zimInstance.on("conversationChanged", handler);
  zimInstance.on("receiveConversationMessage", handler);
  zimInstance.on("conversationTotalUnreadMessageCountUpdated", handler);

  return () => {
    zimInstance.off("conversationChanged", handler);
    zimInstance.off("receiveConversationMessage", handler);
    zimInstance.off("conversationTotalUnreadMessageCountUpdated", handler);
  };
};

export function unreadCountHandler() {
  const selectedConversation =
    useSelectedConversation.getState().selectedConversation;
  if (zimInstance && selectedConversation) {
    zimInstance.clearConversationUnreadMessageCount(
      selectedConversation.conversationID,
      0
    );
    return true;
  } else {
    return false;
  }
}

export const sendTextMessage = async (
  toConversationID,
  conversationType,
  messageText
) => {
  if (!zimInstance) {
    throw new Error("ZIM instance not initialized.");
  }

  const config = { priority: 1 };
  const notification = {
    onMessageAttached: function (message) {
      console.log("Message attached:", message);
    },
  };

  const messageObj = {
    type: 1,
    message: messageText,
  };

  try {
    const { message } = await zimInstance.sendMessage(
      messageObj,
      toConversationID,
      conversationType,
      config,
      notification
    );

    return message;
  } catch (error) {
    console.error("Failed to send message:", error);
    throw error;
  }
};

export const onReceiveMessage = (callback) => {
  if (!zimInstance) {
    console.warn("ZIM instance not initialized. Cannot listen to messages.");
    return () => {};
  }

  const listener = (zim, { messageList, info, fromConversationID }) => {
    console.log("peerMessageReceived:", messageList, info, fromConversationID);
    callback({
      messageList: messageList,
      fromConversationID: fromConversationID,
    });
  };

  zimInstance.on("peerMessageReceived", listener);

  return () => {
    if (zimInstance) {
      zimInstance.off("peerMessageReceived", listener);
    }
  };
};
