"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Open every newly visited page at the top; Back/Forward keep their position. */
export function ScrollToTop() {
  const pathname = usePathname();
  const isHistoryNav = useRef(false);
  const currentPath = useRef(pathname);

  useEffect(() => {
    const onPopState = () => {
      // Only a path change consumes the flag, so ignore same-page history steps
      isHistoryNav.current = window.location.pathname !== currentPath.current;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    currentPath.current = pathname;
    if (isHistoryNav.current) {
      isHistoryNav.current = false;
      return;
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, [pathname]);

  return null;
}
