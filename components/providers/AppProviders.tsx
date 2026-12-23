"use client";

import { AuthModalProvider } from "@/components/auth/AuthModalContext";
import { CartCloudSync } from "@/components/providers/CartCloudSync";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthModalProvider>
      <CartCloudSync />
      {children}
    </AuthModalProvider>
  );
}
