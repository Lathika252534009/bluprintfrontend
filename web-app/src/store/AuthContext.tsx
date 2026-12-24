import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, profileService, setUnauthorizedHandler } from '../services';
import type { UserProfile } from '../types';
import { clearSessionStorage, getStoredUserId, setStoredUserId } from '../utils';

export type UserRole = 'student';

interface AuthContextValue {
  userId: number | null;
  role: UserRole | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  isCheckingSession: boolean;
  sessionExpiredMessage: string | null;
  clearSessionExpiredMessage: () => void;
  setSession: (userId: number, profile?: UserProfile | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<number | null>(() => getStoredUserId());
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(() => Boolean(getStoredUserId()));
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null);
  const verifiedUserIdRef = useRef<number | null>(null);

  useEffect(() => {
    setStoredUserId(userId);
  }, [userId]);

  const setProfile = useCallback((nextProfile: UserProfile | null) => {
    setProfileState(nextProfile);
    if (nextProfile?.id) {
      verifiedUserIdRef.current = nextProfile.id;
    }
  }, []);

  // Verify stored session once per userId against MySQL via GET /api/profile.php
  useEffect(() => {
    let active = true;

    if (!userId) {
      verifiedUserIdRef.current = null;
      setIsCheckingSession(false);
      return;
    }

    if (verifiedUserIdRef.current === userId) {
      setIsCheckingSession(false);
      return;
    }

    setIsCheckingSession(true);
    profileService
      .getProfile(userId)
      .then((data) => {
        if (!active) return;
        verifiedUserIdRef.current = userId;
        setProfileState(data);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && (err.status === 401 || err.status === 404)) {
          verifiedUserIdRef.current = null;
          clearSessionStorage();
          setUserId(null);
          setProfileState(null);
          setSessionExpiredMessage('Your previous session is no longer valid. Please log in again.');
        }
      })
      .finally(() => {
        if (active) setIsCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const logout = useCallback(() => {
    verifiedUserIdRef.current = null;
    clearSessionStorage();
    setUserId(null);
    setProfileState(null);
    setSessionExpiredMessage(null);
  }, []);

  const setSession = useCallback((nextUserId: number, nextProfile?: UserProfile | null) => {
    // Mark verified immediately so Login/Signup doesn't trigger a duplicate profile request
    verifiedUserIdRef.current = nextProfile !== undefined ? nextUserId : null;
    setSessionExpiredMessage(null);
    setUserId(nextUserId);
    if (nextProfile !== undefined) {
      setProfileState(nextProfile);
    }
  }, []);

  const clearSessionExpiredMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((reason) => {
      verifiedUserIdRef.current = null;
      clearSessionStorage();
      setUserId(null);
      setProfileState(null);
      setSessionExpiredMessage(reason || 'Your session expired. Please log in again.');
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const isAuthenticated = userId !== null && userId > 0;

  const value = useMemo<AuthContextValue>(
    () => ({
      userId,
      role: isAuthenticated ? 'student' : null,
      profile,
      isAuthenticated,
      isCheckingSession,
      sessionExpiredMessage,
      clearSessionExpiredMessage,
      setSession,
      setProfile,
      logout,
    }),
    [
      userId,
      isAuthenticated,
      profile,
      isCheckingSession,
      sessionExpiredMessage,
      clearSessionExpiredMessage,
      setSession,
      setProfile,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
