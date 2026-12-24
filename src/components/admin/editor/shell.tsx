"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import {
  discardAction,
  publishAction,
  restoreAction,
  trashAction,
  unpublishAction,
  type ContentKind,
  type Result,
} from "@/app/admin/(panel)/content-actions";
import { Dialog } from "../dialog";
import { Icon } from "../icons";
import { toast } from "../toast";
import type { SaveState } from "./use-draft";

export type Missing = { id: string; label: string };

const STATUS = {
  idle: "Tersimpan otomatis",
  saving: "Menyimpan…",
  saved: "Tersimpan",
  offline: "Belum tersimpan. Mencoba lagi…",
};

/** Bar atas, jendela terbit, dan pengaturan lain. Isinya dari tiap editor. */
export function EditorShell({
  kind,
  live,
  liveSlug,
  changed,
  state,
  missing,
  flush,
  saved,
  onJump,
  toolbar,
  settings,
  confirm,
  onPublish,
  children,
}: {
  kind: ContentKind;
  live: boolean;
  liveSlug: string | null;
  changed: boolean;
  state: SaveState;
  missing: Missing[];
  flush: () => Promise<boolean>;
  saved: () => { id?: string; revision: number; blank: boolean };
  /** Antar pengguna ke bagian yang belum diisi. */
  onJump: (id: string) => void;
  toolbar?: ReactNode;
  settings: ReactNode;
  confirm: ReactNode;
  /** Dipanggil sebelum terbit, untuk isian di jendela konfirmasi. */
  onPublish?: () => void;
  children: ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState<"settings" | "missing" | "publish" | null>(
    null,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = `/admin/${kind}`;
  const name = kind === "artikel" ? "artikel" : "portofolio";
  const upToDate = live && !changed;

  // Di HP, bar format harus duduk tepat di atas keyboard.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    const place = () =>
      root.style.setProperty(
        "--keyboard",
        `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`,
      );
    viewport.addEventListener("resize", place);
    viewport.addEventListener("scroll", place);
    return () => {
      viewport.removeEventListener("resize", place);
      viewport.removeEventListener("scroll", place);
      root.style.removeProperty("--keyboard");
    };
  }, []);

  async function leave() {
    const ok = await flush();
    if (
      !ok &&
      !window.confirm(
        "Ketikan terakhir belum tersimpan. Tetap keluar dari halaman ini?",
      )
    )
      return;
    // Draf yang sudah dikosongkan lagi tidak perlu tertinggal di daftar.
    const { id, blank } = saved();
    if (ok && id && blank && !live) await trashAction(kind, id).catch(() => {});
    router.push(list);
  }

  function askPublish() {
    if (upToDate) return toast("Versi ini sudah tampil di website");
    setError("");
    setOpen(missing.length > 0 ? "missing" : "publish");
  }

  async function publish() {
    setBusy(true);
    setError("");
    onPublish?.();
    try {
      if (!(await flush())) {
        setError("Belum tersimpan. Periksa koneksi, lalu coba lagi.");
        return;
      }
      const { id, revision } = saved();
      if (!id) return;
      const result = await publishAction(kind, { id, revision });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast(live ? "Perubahan sudah tampil di website" : "Sudah terbit");
      router.push(list);
    } catch {
      setError("Koneksi terputus. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function act(
    action: (kind: ContentKind, id: string) => Promise<Result>,
    done: (id: string) => void,
  ) {
    const { id } = saved();
    if (!id) return router.push(list);
    setBusy(true);
    try {
      await flush();
      const result = await action(kind, id);
      if (result.ok) done(id);
      else toast(result.error);
    } catch {
      toast("Koneksi terputus. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="editor">
      <header className="editor-bar">
        <div>
          <button
            type="button"
            className="icon-button"
            aria-label={`Kembali ke daftar ${name}`}
            onClick={() => void leave()}
          >
            <Icon name="back" />
          </button>
          <span
            role="status"
            className={`save-state ${state.kind === "error" || state.kind === "offline" ? "error" : ""}`}
          >
            {state.kind === "error" ? "Belum tersimpan" : STATUS[state.kind]}
          </span>
          <button
            type="button"
            className="icon-button"
            aria-label="Pengaturan lain"
            title="Pengaturan lain"
            onClick={() => setOpen("settings")}
          >
            <Icon name="settings" />
          </button>
          <button
            type="button"
            className={`button ${upToDate ? "secondary" : ""}`}
            onClick={askPublish}
          >
            {upToDate
              ? "Sudah terbit"
              : live
                ? "Terbitkan perubahan"
                : "Terbitkan"}
          </button>
        </div>
      </header>
      {state.kind === "error" ? (
        <div role="alert" className="editor-alert">
          <p>{state.message}</p>
          {state.reason === "login" ? (
            <a href="/admin/login" target="_blank" rel="noreferrer">
              Buka halaman login
            </a>
          ) : null}
          {state.reason === "conflict" ? (
            <button type="button" onClick={() => window.location.reload()}>
              Muat ulang
            </button>
          ) : null}
        </div>
      ) : null}
      {toolbar}
      <div className="sheet-page">{children}</div>

      {open === "missing" ? (
        <Dialog
          title={
            missing.length === 1
              ? "Tinggal satu lagi"
              : `Tinggal ${missing.length} lagi`
          }
          onClose={() => setOpen(null)}
        >
          <p className="muted">Lengkapi dulu sebelum diterbitkan.</p>
          <ul className="missing">
            {missing.map((item) => (
              <li key={item.id}>
                <span>{item.label}</span>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => {
                    // Jendela harus tertutup dulu supaya isian di belakangnya
                    // bisa menerima kursor, dan tetap dalam satu ketukan
                    // supaya keyboard HP ikut terbuka.
                    flushSync(() => setOpen(null));
                    onJump(item.id);
                  }}
                >
                  Isi sekarang
                </button>
              </li>
            ))}
          </ul>
        </Dialog>
      ) : null}

      {open === "publish" ? (
        <Dialog
          title={live ? "Terbitkan perubahan?" : "Siap diterbitkan"}
          onClose={() => setOpen(null)}
        >
          {confirm}
          {error ? (
            <p role="alert" className="error">
              {error}
            </p>
          ) : null}
          <button
            type="button"
            className="button full"
            disabled={busy}
            onClick={() => void publish()}
          >
            {busy ? "Menerbitkan…" : "Terbitkan sekarang"}
          </button>
        </Dialog>
      ) : null}

      {open === "settings" ? (
        <Dialog side title="Pengaturan lain" onClose={() => setOpen(null)}>
          {settings}
          <div className="danger">
            {liveSlug ? (
              <a href={`/${kind}/${liveSlug}`} target="_blank" rel="noreferrer">
                Lihat di website
              </a>
            ) : null}
            {live && changed ? (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void act(discardAction, () => {
                    toast("Kembali ke versi yang terbit");
                    router.refresh();
                  })
                }
              >
                Buang perubahan, kembali ke versi terbit
              </button>
            ) : null}
            {live ? (
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void act(unpublishAction, () => {
                    toast("Sudah tidak tampil di website");
                    router.push(list);
                  })
                }
              >
                Turunkan dari website
              </button>
            ) : null}
            <button
              type="button"
              className="red"
              disabled={busy}
              onClick={() =>
                void act(trashAction, (id) => {
                  toast("Sudah dihapus", () => {
                    void restoreAction(kind, id).then((result) => {
                      toast(result.ok ? "Sudah dikembalikan" : result.error);
                      router.refresh();
                    });
                  });
                  router.push(list);
                })
              }
            >
              Hapus {name}
            </button>
          </div>
        </Dialog>
      ) : null}
    </div>
  );
}

/** Sorot sebentar bagian yang dituju, lalu taruh kursor di sana. */
export function focusField(id: string) {
  // Halaman tulis sebelumnya bisa masih ada di dokumen, tapi tersembunyi.
  const element = [
    ...document.querySelectorAll<HTMLElement>(`[id="${id}"]`),
  ].find((item) => item.checkVisibility());
  if (!element) return;
  element.scrollIntoView({ block: "center" });
  element.classList.add("hot");
  setTimeout(() => element.classList.remove("hot"), 1700);
  element.focus({ preventScroll: true });
}
