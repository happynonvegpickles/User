"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { QuickAddModal } from "@/components/product/QuickAddModal";

interface QuickAddContextValue {
  openQuickAdd: (productId: string) => void;
  closeQuickAdd: () => void;
}

const QuickAddContext = createContext<QuickAddContextValue | null>(null);

export function QuickAddProvider({ children }: { children: React.ReactNode }) {
  const [productId, setProductId] = useState<string | null>(null);

  const openQuickAdd = useCallback((id: string) => {
    setProductId(id);
  }, []);

  const closeQuickAdd = useCallback(() => {
    setProductId(null);
  }, []);

  const value = useMemo(
    () => ({ openQuickAdd, closeQuickAdd }),
    [openQuickAdd, closeQuickAdd]
  );

  return (
    <QuickAddContext.Provider value={value}>
      {children}
      <QuickAddModal productId={productId} onClose={closeQuickAdd} />
    </QuickAddContext.Provider>
  );
}

export function useQuickAdd() {
  const ctx = useContext(QuickAddContext);
  if (!ctx) {
    return {
      openQuickAdd: (id: string) => {
        window.location.href = `/product/${id}`;
      },
      closeQuickAdd: () => {},
    };
  }
  return ctx;
}
