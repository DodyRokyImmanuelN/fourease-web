"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "./icons";

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/**
 * Daftar yang urutannya diatur dengan digeser, di mouse maupun layar sentuh.
 * Dengan keyboard: fokus ke titik geser, lalu panah atas atau bawah.
 */
export function Sortable<T extends { id: string }>({
  items,
  label,
  className,
  onChange,
  children,
}: {
  items: T[];
  label: (item: T) => string;
  className: string;
  /** `done` bernilai true saat urutan selesai diubah dan perlu disimpan. */
  onChange: (items: T[], done: boolean) => void;
  children: (item: T) => ReactNode;
}) {
  const [drag, setDrag] = useState<{ id: string; offset: number } | null>(null);

  function start(event: React.PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    const row = event.currentTarget.closest<HTMLElement>("[data-id]")!;
    const pointer = event.pointerId;
    let list = items;
    let from = event.clientY;
    let moved = false;
    setDrag({ id, offset: 0 });

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      const index = list.findIndex((item) => item.id === id);
      let offset = e.clientY - from;
      const next = row.nextElementSibling as HTMLElement | null;
      const previous = row.previousElementSibling as HTMLElement | null;
      if (next && offset > next.offsetHeight / 2) {
        from += next.offsetHeight;
        list = move(list, index, index + 1);
      } else if (previous && -offset > previous.offsetHeight / 2) {
        from -= previous.offsetHeight;
        list = move(list, index, index - 1);
      } else {
        setDrag({ id, offset });
        return;
      }
      offset = e.clientY - from;
      moved = true;
      onChange(list, false);
      setDrag({ id, offset });
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      setDrag(null);
      if (moved) onChange(list, true);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
  }

  return (
    <div className={`sortable ${className}`}>
      {items.map((item, index) => (
        <div
          key={item.id}
          data-id={item.id}
          className={`sort-row ${drag?.id === item.id ? "dragging" : ""}`}
          style={
            drag?.id === item.id
              ? { transform: `translateY(${drag.offset}px)` }
              : undefined
          }
        >
          <button
            type="button"
            className="grip"
            aria-label={`Geser ${label(item)}. Pakai panah atas dan bawah di keyboard.`}
            onPointerDown={(event) => start(event, item.id)}
            onKeyDown={(event) => {
              const to =
                event.key === "ArrowUp"
                  ? index - 1
                  : event.key === "ArrowDown"
                    ? index + 1
                    : -1;
              if (to < 0 || to >= items.length) return;
              event.preventDefault();
              const grip = event.currentTarget;
              onChange(move(items, index, to), true);
              requestAnimationFrame(() => grip.focus());
            }}
          >
            <Icon name="grip" />
          </button>
          {children(item)}
        </div>
      ))}
    </div>
  );
}
