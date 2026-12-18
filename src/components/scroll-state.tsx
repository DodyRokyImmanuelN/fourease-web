"use client";

import { useEffect } from "react";

export function ScrollState() {
  useEffect(() => {
    const root = document.documentElement;

    function update() {
      root.dataset.scrolled = window.scrollY > 8 ? "true" : "false";
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      delete root.dataset.scrolled;
    };
  }, []);

  return null;
}
