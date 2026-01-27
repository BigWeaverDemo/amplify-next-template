"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getCurrentUser,
  fetchUserAttributes,
  signOut,
  AuthUser,
} from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";

interface UserAttributes {
  email?: string;
  given_name?: string;
  family_name?: string;
  name?: string;
  picture?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  userAttributes: UserAttributes | null;
  error: Error | null;
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
    userAttributes: null,
    error: null,
  });

  const checkAuth = useCallback(async () => {
    try {
      const user = await getCurrentUser();
      const attributes = await fetchUserAttributes();
      setAuthState({
        isAuthenticated: true,
        isLoading: false,
        user,
        userAttributes: attributes as UserAttributes,
        error: null,
      });
    } catch {
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        userAttributes: null,
        error: null,
      });
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut();
      setAuthState({
        isAuthenticated: false,
        isLoading: false,
        user: null,
        userAttributes: null,
        error: null,
      });
    } catch (error) {
      setAuthState((prev) => ({
        ...prev,
        error: error instanceof Error ? error : new Error("Sign out failed"),
      }));
    }
  }, []);

  useEffect(() => {
    checkAuth();

    const unsubscribe = Hub.listen("auth", ({ payload }) => {
      switch (payload.event) {
        case "signedIn":
        case "tokenRefresh":
          checkAuth();
          break;
        case "signedOut":
          setAuthState({
            isAuthenticated: false,
            isLoading: false,
            user: null,
            userAttributes: null,
            error: null,
          });
          break;
        case "tokenRefresh_failure":
        case "signInWithRedirect_failure":
          setAuthState((prev) => ({
            ...prev,
            isLoading: false,
            error: new Error("Authentication failed"),
          }));
          break;
      }
    });

    return unsubscribe;
  }, [checkAuth]);

  return {
    ...authState,
    signOut: handleSignOut,
    refreshAuth: checkAuth,
  };
}

export default useAuth;
