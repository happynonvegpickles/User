"use client";

import { AuthModalProvider } from "@/components/auth/AuthModalContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return <AuthModalProvider>{children}</AuthModalProvider>;
}
