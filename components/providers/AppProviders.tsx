"use client";

import { AuthModalProvider } from "@/components/auth/AuthModalContext";
import { CartCloudSync } from "@/components/providers/CartCloudSync";
import { ScrollToTop } from "@/components/providers/ScrollToTop";
import { QuickAddProvider } from "@/components/product/QuickAddContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthModalProvider>
      <QuickAddProvider>
        <CartCloudSync />
        <ScrollToTop />
        {children}
      </QuickAddProvider>
    </AuthModalProvider>
  );
}
