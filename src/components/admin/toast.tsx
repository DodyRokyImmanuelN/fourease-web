"use client";

import { useEffect, useSyncExternalStore } from "react";

type Toast = { id: number; text: string; undo?: () => void };

let current: Toast | null = null;
let count = 0;
const listeners = new Set<() => void>();

function set(next: Toast | null) {
  current = next;
  for (const listener of listeners) listener();
}

/** Pesan singkat di bawah layar. Tetap tampil walau berpindah halaman. */
export function toast(text: string, undo?: () => void) {
  set({ id: ++count, text, undo });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function Toaster() {
  const item = useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
  useEffect(() => {
    if (!item) return;
    const timer = setTimeout(() => set(null), item.undo ? 8000 : 3500);
    return () => clearTimeout(timer);
  }, [item]);
  return (
    <div role="status" aria-live="polite">
      {item ? (
        <div className="toast" key={item.id}>
          <span>{item.text}</span>
          {item.undo ? (
            <button
              type="button"
              onClick={() => {
                item.undo?.();
                set(null);
              }}
            >
              Urungkan
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
