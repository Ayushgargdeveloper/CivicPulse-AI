"use client";

import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User
} from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getFirebaseAuth } from "@/lib/firebase";
import { isFirebaseConfigured } from "@/lib/firebase/config";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
  profileVersion: number;
  error: string | null;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  updateUserDisplayName: (name: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function normalizeAuthError(error: unknown) {
  if (error instanceof Error) {
    if (
      error.message.includes("auth/missing-initial-state") ||
      error.message.includes("Unable to process request due to missing initial state") ||
      error.message.includes("popup-closed-by-user") ||
      error.message.includes("popup-blocked")
    ) {
      return "Google sign-in could not finish in this embedded browser. Open http://localhost:3000/auth in Chrome, or use email/password here.";
    }

    if (error.message.includes("auth/email-already-in-use")) {
      return "This email already has an account. Switch to Sign In and use the same email/password.";
    }

    return error.message.replace("Firebase: ", "").replace(/\.$/, "");
  }

  return "Authentication failed. Please try again.";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);
  const [profileVersion, setProfileVersion] = useState(0);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return undefined;
    }

    const auth = getFirebaseAuth();
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
  }, [configured]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configured,
      profileVersion,
      error,
      clearError: () => setError(null),
      signInWithEmail: async (email, password) => {
        setError(null);
        try {
          await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
        } catch (authError) {
          setError(normalizeAuthError(authError));
          throw authError;
        }
      },
      registerWithEmail: async (name, email, password) => {
        setError(null);
        try {
          const credential = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
          if (name.trim()) {
            await updateProfile(credential.user, { displayName: name.trim() });
          }
        } catch (authError) {
          setError(normalizeAuthError(authError));
          throw authError;
        }
      },
      signInWithGoogle: async () => {
        setError(null);
        try {
          await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
        } catch (authError) {
          setError(normalizeAuthError(authError));
          throw authError;
        }
      },
      updateUserDisplayName: async (name) => {
        setError(null);
        const currentUser = getFirebaseAuth().currentUser;

        if (!currentUser) {
          throw new Error("Please sign in before updating your profile.");
        }

        try {
          await updateProfile(currentUser, { displayName: name.trim() || null });
          setUser(currentUser);
          setProfileVersion((current) => current + 1);
        } catch (authError) {
          setError(normalizeAuthError(authError));
          throw authError;
        }
      },
      signOutUser: async () => {
        setError(null);
        await signOut(getFirebaseAuth());
      }
    }),
    [configured, error, loading, profileVersion, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
