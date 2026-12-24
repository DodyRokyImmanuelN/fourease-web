"use client";

import { useLayoutEffect, useRef, type ComponentProps } from "react";

/** Kotak tulisan yang tingginya mengikuti isi, tanpa scroll di dalamnya. */
export function GrowText(props: ComponentProps<"textarea">) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    // Browser baru melakukannya sendiri lewat CSS field-sizing.
    if (!ref.current || CSS.supports("field-sizing", "content")) return;
    ref.current.style.height = "auto";
    ref.current.style.height = `${ref.current.scrollHeight}px`;
  }, [props.value]);
  return <textarea rows={1} {...props} ref={ref} />;
}
