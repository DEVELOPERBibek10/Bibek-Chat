/* eslint-disable react-hooks/exhaustive-deps */

import { useCallback, useEffect, useState } from "react";
import { account, ID } from "../Config/appwrite";
import { toast } from "react-toastify";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkUser = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const session = await account.getSession("current");
      if (!session) {
        throw new Error("No active session");
      }
      const currentUser = await account.get();

      if (!currentUser) {
        throw new Error("No user found");
      }
      setUser(() => currentUser);
    } catch (err) {
      setUser(null);
      setError(err.message || "Something went wrong");
      toast.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      setError(null);
      setLoading(true);
      const session = await account.createEmailPasswordSession(email, password);

      if (!session) {
        throw new Error("Login failed Unexpectedly");
      }
      const currentUser = await account.get();

      setUser(() => currentUser);
      console.log(currentUser);
      toast.success("Logged in sucessfully");
      return { session, currentUser };
    } catch (err) {
      setError(err.message);
      if (err.code === 400) {
        toast.error("Please enter a valid email and password.");
        return;
      } else if (err.code === 401) {
        toast.error("Invalid email or password. Try again.");
        return;
      } else if (err.code === 429) {
        toast.error("Too many login attempts. Please wait a few minutes.");
        return;
      } else if (err.code === 0) {
        toast.error("Network issue. Check your internet connection.");
        return;
      }
      toast.error(`Login Error: ${err.message}`);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createAccount = useCallback(
    async (username, email, password) => {
      try {
        setLoading(true);
        setError(null);
        const userAccount = await account.create(
          ID.unique(),
          email,
          password,
          username.trim()
        );

        if (!userAccount) {
          throw new Error("Account creation failed unexpectedly");
        }
        toast.success("Account created sucessfully");
        await login(email, password);
        const currentUser = await account.get();

        return { userAccount, currentUser };
      } catch (err) {
        setError(err.message || "Something went wrong");
        if (err.code === 409) {
          toast.error("User already exists");
          return;
        }
        toast.error(error);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [login]
  );

  const logout = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setUser(null);
      await account.deleteSessions();
      toast.success("Logged out sucessfully");
    } catch (err) {
      setError(err.message);
      if (err.code === 401) {
        toast.error("Already logged out or session expired");
        return;
      } else if (Error.code === 404) {
        toast.error("Session not found");
        return;
      }

      toast.error(`Logout error: ${error}`);
      throw Error;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkUser();
  }, [checkUser]);

  return {
    user,
    loading,
    error,
    checkUser,
    createAccount,
    login,
    logout,
  };
}
