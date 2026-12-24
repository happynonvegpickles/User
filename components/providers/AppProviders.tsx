"use client";

import { AuthModalProvider } from "@/components/auth/AuthModalContext";
import { CartCloudSync } from "@/components/providers/CartCloudSync";
import { QuickAddProvider } from "@/components/product/QuickAddContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthModalProvider>
      <QuickAddProvider>
        <CartCloudSync />
        {children}
      </QuickAddProvider>
    </AuthModalProvider>
  );
}
