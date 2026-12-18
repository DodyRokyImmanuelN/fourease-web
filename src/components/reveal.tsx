"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealState = "static" | "armed" | "in";

export function Reveal({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<RevealState>("static");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let firstCheck = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (firstCheck) {
          firstCheck = false;
          if (entry.isIntersecting) {
            observer.disconnect();
          } else {
            setState("armed");
          }
          return;
        }
        if (entry.intersectionRatio >= 0.2) {
          setState("in");
          observer.disconnect();
        }
      },
      { threshold: [0, 0.2] },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} data-reveal={state} className={className}>
      {children}
    </div>
  );
}
