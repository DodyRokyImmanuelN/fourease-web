"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./icons";

/** Jendela di tengah, atau lembar di samping. Di HP keduanya muncul dari bawah. */
export function Dialog({
  title,
  side = false,
  onClose,
  children,
}: {
  title: string;
  side?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (element && !element.open) element.showModal();
    return () => element?.close();
  }, []);
  // Tutup hanya kalau tekanan dimulai di luar jendela, supaya memblok teks
  // sampai keluar jendela tidak ikut menutupnya.
  const outside = useRef(false);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={side ? "sheet" : "window"}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        outside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (outside.current && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dialog-body">
        <div className="dialog-head">
          <h2>{title}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Tutup"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
