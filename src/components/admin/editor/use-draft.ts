"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  saveDraftAction,
  type ContentKind,
} from "@/app/admin/(panel)/content-actions";

const DELAY = 700;
const RETRY = 5000;

export type SaveState =
  | { kind: "idle" | "saving" | "saved" | "offline" }
  | { kind: "error"; message: string; reason: "login" | "conflict" | "input" };

type Box<T> = {
  draft: T;
  id?: string;
  revision: number;
  dirty: boolean;
  stopped: boolean;
  running: Promise<boolean> | null;
  timer?: ReturnType<typeof setTimeout>;
};

/**
 * Isi yang sedang disunting, disimpan otomatis. Penyimpanan berjalan satu per
 * satu, jadi ketikan terbaru selalu yang terakhir tersimpan.
 */
export function useDraft<T extends object>(
  kind: ContentKind,
  initial: { id?: string; revision: number; changed: boolean; draft: T },
  /** Belum ada isinya sama sekali. Tulisan baru yang kosong tidak disimpan. */
  isBlank: (draft: T) => boolean,
) {
  const [draft, setDraft] = useState(initial.draft);
  const [changed, setChanged] = useState(initial.changed);
  const [state, setState] = useState<SaveState>({ kind: "idle" });
  const box = useRef<Box<T>>({
    draft: initial.draft,
    id: initial.id,
    revision: initial.revision,
    dirty: false,
    stopped: false,
    running: null,
  });

  /** Simpan sekarang. Hasilnya true kalau semua ketikan sudah aman di server. */
  const flush = useCallback(async (): Promise<boolean> => {
    const b = box.current;
    clearTimeout(b.timer);
    if (b.running) await b.running;
    if (b.stopped) return false;
    if (!b.dirty) return true;
    if (!b.id && isBlank(b.draft)) {
      b.dirty = false;
      setState({ kind: "idle" });
      return true;
    }
    const loop = async () => {
      while (b.dirty) {
        b.dirty = false;
        setState({ kind: "saving" });
        try {
          const result = await saveDraftAction(kind, {
            id: b.id,
            revision: b.revision,
            draft: b.draft,
          });
          if (!result.ok) {
            b.dirty = true;
            b.stopped = result.reason === "conflict";
            setState({
              kind: "error",
              message: result.error,
              reason: result.reason,
            });
            return false;
          }
          if (!b.id)
            // Alamat halaman ikut berubah supaya muat ulang membuka tulisan ini.
            window.history.replaceState(
              null,
              "",
              `/admin/${kind}/${result.id}`,
            );
          b.id = result.id;
          b.revision = result.revision;
          setChanged(result.changed);
        } catch {
          b.dirty = true;
          setState({ kind: "offline" });
          return false;
        }
      }
      setState({ kind: "saved" });
      return true;
    };
    b.running = loop();
    const ok = await b.running;
    b.running = null;
    return ok;
  }, [kind, isBlank]);

  const update = useCallback(
    (patch: Partial<T>) => {
      const b = box.current;
      b.draft = { ...b.draft, ...patch };
      setDraft(b.draft);
      if (b.stopped) return;
      b.dirty = true;
      setChanged(true);
      setState({ kind: "saving" });
      clearTimeout(b.timer);
      b.timer = setTimeout(() => void flush(), DELAY);
    },
    [flush],
  );

  // Koneksi terputus atau sesi habis: coba lagi berkala sampai berhasil.
  const waiting =
    state.kind === "offline" ||
    (state.kind === "error" && state.reason === "login");
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => void flush(), RETRY);
    return () => clearInterval(timer);
  }, [waiting, flush]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    const onUnload = (event: BeforeUnloadEvent) => {
      if (box.current.dirty || box.current.running) event.preventDefault();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", onUnload);
      void flush();
    };
  }, [flush]);

  const saved = useCallback(
    () => ({
      id: box.current.id,
      revision: box.current.revision,
      blank: isBlank(box.current.draft),
    }),
    [isBlank],
  );

  return { draft, update, flush, changed, state, saved };
}
