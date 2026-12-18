import type { ReactNode } from "react";

export function Highlight({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 300 20"
        preserveAspectRatio="none"
        className="absolute -bottom-[0.1em] -left-[2%] -z-10 h-[0.34em] w-[104%]"
      >
        <path
          className="anim-draw"
          pathLength={1}
          d="M4 13 C 70 6, 150 5, 296 10"
          stroke="#f2c94c"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
