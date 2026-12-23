"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AuthModal } from "@/components/auth/AuthModal";

type AuthModalContextValue = {
  openAuthModal: (mode?: "login" | "signup") => void;
  closeAuthModal: () => void;
  isOpen: boolean;
};

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");

  const openAuthModal = useCallback((m: "login" | "signup" = "login") => {
    setMode(m);
    setOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({ openAuthModal, closeAuthModal, isOpen: open }),
    [openAuthModal, closeAuthModal, open]
  );

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      <AuthModal
        open={open}
        initialMode={mode}
        onClose={closeAuthModal}
      />
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) {
    return {
      openAuthModal: () => {},
      closeAuthModal: () => {},
      isOpen: false,
    };
  }
  return ctx;
}
