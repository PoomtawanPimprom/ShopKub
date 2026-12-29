"use client";
import { useEffect, useState } from "react";

/** Next.js adds this to the address of every page it loads in the background. */
const PAGE_DATA_PARAM = "_rsc=";
const RETRY_DELAYS_MS = [50, 300, 1000];

/**
 * Works around a bug in the React version inside Next.js 15.5: when a page's
 * data arrives, React sometimes doesn't notice, and the old page stays until the
 * visitor touches something. Any update makes React look again, so this makes a
 * small one after each page load. Check whether it can go when upgrading Next.js.
 */
export default function NavigationRetry() {
  const [, setCount] = useState(0);

  useEffect(() => {
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const retryAfter = (delay: number) => {
      const timer = setTimeout(() => {
        timers.delete(timer);
        setCount((count) => count + 1);
      }, delay);
      timers.add(timer);
    };

    const observer = new PerformanceObserver((list) => {
      if (list.getEntries().some(({ name }) => name.includes(PAGE_DATA_PARAM))) {
        RETRY_DELAYS_MS.forEach(retryAfter);
      }
    });
    observer.observe({ type: "resource" });

    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return null;
}
