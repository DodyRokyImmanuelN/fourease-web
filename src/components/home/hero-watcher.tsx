"use client";

import { useEffect, useRef } from "react";

export function HeroWatcher() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = ref.current?.parentElement;
    if (!hero) return;
    const root = document.documentElement;

    const observer = new IntersectionObserver(([entry]) => {
      root.dataset.heroVisible = entry.isIntersecting ? "true" : "false";
    });
    observer.observe(hero);

    return () => {
      observer.disconnect();
      delete root.dataset.heroVisible;
    };
  }, []);

  return <span ref={ref} hidden />;
}
