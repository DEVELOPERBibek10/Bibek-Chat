import { useEffect, useState } from "react";
import {
  addFriendZIM,
  deleteConversationZIM,
  deleteFriendZIM,
  loginZIM,
  logoutZIM,
  sendTextMessage,
  unreadCountHandler,
  watchConversationList,
  watchTokenExpiry,
} from "../Services/ZimServices";
import { toast } from "react-toastify";
import { appConfig, generateZegoToken } from "../utils/ZimToken";
import useSelectedConversation from "../Store/useSelectedConversation";
import { useAuthContext } from "../Context/useAuthContext";

function useChat() {
  const [conversations, setConversations] = useState([]);
  const { user, logout } = useAuthContext();
  const clearSelectedConversation = useSelectedConversation(
    (state) => state.clearSelectedConversation
  );

  const [loadingZim, setLoadingZim] = useState(true);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [zimError, setZimError] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [addingFriend, setAddingFriend] = useState(false);
  const [deletingFriend, setDeletingFriend] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoadingZim(false);
      return;
    }

    setLoadingZim(true);
    setZimError(null);
    let cleanupTokenWatcher = () => {};
    let cleanupConversationWatcher = () => {};

    const initializeZim = async () => {
      try {
        const token = generateZegoToken(user.$id);

        await loginZIM({
          appID: appConfig.appID,
          userID: user.$id,
          userName: user.name,
          token: token,
          imageURL: "",
        });

        setIsLoggedIn(true);
        cleanupTokenWatcher = watchTokenExpiry(generateZegoToken, user.$id);

        setLoadingConversations(true);
        cleanupConversationWatcher = watchConversationList(
          setConversations,
          setLoadingConversations
        );
      } catch (error) {
        console.error("ZIM initialization or data fetch failed:", error);
        setZimError(error.message);
      } finally {
        setLoadingZim(false);
      }
    };

    initializeZim();

    return () => {
      cleanupTokenWatcher();
      cleanupConversationWatcher();
    };
  }, [user]);

  async function handleAddFriend(friendId, setFriendId) {
    if (!friendId.trim()) {
      toast.warn("Please enter a User ID to add.");
      setFriendId("");
      return;
    }

    if (friendId.trim() === user.$id) {
      toast.error("You cannot add yourself as a friend.");
      setFriendId("");
      return;
    }

    setAddingFriend(true);
    try {
      const config = {
        wording: "",
        friendAlias: "",
        friendAttributes: {},
      };

      await addFriendZIM(friendId, config);

      await sendTextMessage(friendId, 0, `Hello I am ${user.name}`);
      toast.success(`Added ${friendId} as a friend!`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to add Friend");
    } finally {
      setFriendId("");
      setAddingFriend(false);
    }
  }

  async function handleDeleteFriend(userID) {
    if (deletingFriend) return;
    setDeletingFriend(true);

    try {
      await deleteFriendZIM(userID, {
        isTwoWay: 1,
      });
      await deleteConversationZIM(userID);

      setConversations((prevConversations) =>
        prevConversations.filter((conv) => conv.conversationID !== userID)
      );

      toast.success("Friend deleted successfully!");
      clearSelectedConversation();
    } catch (error) {
      console.error("Failed to delete friend:", error);
      toast.error("Failed to delete friend.");
    } finally {
      setDeletingFriend(false);
    }
  }

  async function handleLogout() {
    await logoutZIM();
    logout();
  }

  function unreadCountReset(convId, selectedId) {
    if (convId === selectedId) {
      return unreadCountHandler();
    }
  }

  return {
    conversations,
    loadingZim,
    loadingConversations,
    searchText,
    setSearchText,
    setConversations,
    addingFriend,
    deletingFriend,
    handleAddFriend,
    handleDeleteFriend,
    handleLogout,
    unreadCountReset,
    zimError,
    isLoggedIn,
  };
}

export default useChat;
