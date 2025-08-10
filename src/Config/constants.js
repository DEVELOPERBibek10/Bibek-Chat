export const APPWRITE_CONFIG = {
  DATABASE_ID: import.meta.env.VITE_APPWRITE_DATABASE_ID || "chat-database",
  PROJECT_ID: import.meta.env.VITE_APPWRITE_PROJECT_ID,
  COLLECTIONS: {
    USERS: import.meta.env.VITE_APPWRITE_USERS_COLLECTION_ID || "users",
    MESSAGES:
      import.meta.env.VITE_APPWRITE_MESSAGES_COLLECTION_ID || "messages",
    CONVERSATIONS:
      import.meta.env.VITE_APPWRITE_CONVERSATIONS_COLLECTION_ID ||
      "conversations",
  },

  PROFILE_BUCKET:
    import.meta.env.VITE_APPWRITE_PROFILE_BUCKET_ID || "profile-pictures",
};
