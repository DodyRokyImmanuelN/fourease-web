"use client";

import { useEffect, useRef, useState } from "react";
import {
  deleteFaqAction,
  reorderFaqsAction,
  saveFaqAction,
} from "@/app/admin/(panel)/faq/actions";
import type { Faq } from "@/content/faqs";
import { GrowText } from "./grow-text";
import { Icon } from "./icons";
import { PageTitle } from "./page-title";
import { Sortable } from "./sortable";
import { toast } from "./toast";

/** `serverId` kosong selama pertanyaan baru belum lengkap dan belum tersimpan. */
type Item = {
  id: string;
  serverId?: string;
  question: string;
  answer: string;
  published: boolean;
};

const OFFLINE = "Koneksi terputus. Coba lagi.";

export function FaqEditor({ initial }: { initial: Faq[] }) {
  const [items, setItems] = useState<Item[]>(() =>
    initial.map((faq) => ({ ...faq, serverId: faq.id })),
  );
  const [status, setStatus] = useState("");
  const [fresh, setFresh] = useState<string | null>(null);
  const latest = useRef(items);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  function change(next: Item[]) {
    latest.current = next;
    setItems(next);
  }

  /** Antre satu per satu, supaya urutan penyimpanan sama dengan urutan ketikan. */
  function enqueue(task: () => Promise<void>) {
    queue.current = queue.current.then(task).catch(() => setStatus(OFFLINE));
    return queue.current;
  }

  const ids = () =>
    latest.current.flatMap((item) => (item.serverId ? [item.serverId] : []));

  async function store(id: string) {
    const item = latest.current.find((x) => x.id === id);
    if (!item) return;
    if (!item.question.trim() || !item.answer.trim()) {
      setStatus("Isi pertanyaan dan jawabannya");
      return;
    }
    setStatus("Menyimpan…");
    const result = await saveFaqAction({
      id: item.serverId,
      question: item.question,
      answer: item.answer,
      published: item.published,
    });
    if (!result.ok) {
      setStatus(result.error);
      return;
    }
    if (!item.serverId)
      change(
        latest.current.map((x) =>
          x.id === id ? { ...x, serverId: result.id } : x,
        ),
      );
    setStatus("Tersimpan");
  }

  function edit(id: string, patch: Partial<Item>) {
    change(latest.current.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    clearTimeout(timers.current.get(id));
    timers.current.set(
      id,
      setTimeout(() => {
        timers.current.delete(id);
        void enqueue(() => store(id));
      }, 700),
    );
  }

  useEffect(() => {
    const pending = timers.current;
    const onUnload = (event: BeforeUnloadEvent) => {
      if (pending.size > 0) event.preventDefault();
    };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, []);

  function remove(item: Item) {
    const index = latest.current.findIndex((x) => x.id === item.id);
    clearTimeout(timers.current.get(item.id));
    timers.current.delete(item.id);
    change(latest.current.filter((x) => x.id !== item.id));
    if (!item.serverId) return;
    const { serverId } = item;
    void enqueue(async () => {
      const result = await deleteFaqAction(serverId);
      if (!result.ok) setStatus(result.error);
    });
    toast("Pertanyaan dihapus", () => {
      const back = { ...item, serverId: undefined };
      const next = [...latest.current];
      next.splice(index, 0, back);
      change(next);
      void enqueue(async () => {
        await store(item.id);
        await reorderFaqsAction(ids());
      });
    });
  }

  return (
    <>
      <PageTitle
        title="FAQ"
        back={{ href: "/admin/lainnya", label: "Lainnya" }}
        description="Klik teks untuk mengubah. Geser untuk mengatur urutan."
        action={
          <button
            type="button"
            className="button"
            onClick={() => {
              const id = `baru-${crypto.randomUUID()}`;
              setFresh(id);
              change([
                ...latest.current,
                { id, question: "", answer: "", published: true },
              ]);
            }}
          >
            Tambah pertanyaan
          </button>
        }
      />
      <p role="status" className="faq-status muted">
        {status || "Tersimpan otomatis"}
      </p>
      <Sortable
        className="faq"
        items={items}
        label={(item) => item.question || "pertanyaan baru"}
        onChange={(next, done) => {
          change(next);
          if (done)
            void enqueue(async () => {
              const result = await reorderFaqsAction(ids());
              setStatus(result.ok ? "Urutan tersimpan" : result.error);
            });
        }}
      >
        {(item) => (
          <>
            <div className="faq-text">
              <GrowText
                className="question"
                maxLength={300}
                value={item.question}
                autoFocus={fresh === item.id}
                placeholder="Tulis pertanyaannya"
                aria-label="Pertanyaan"
                onChange={(event) =>
                  edit(item.id, {
                    question: event.target.value.replace(/\n/g, " "),
                  })
                }
              />
              <GrowText
                className="answer"
                maxLength={2000}
                value={item.answer}
                placeholder="Tulis jawabannya"
                aria-label="Jawaban"
                onChange={(event) =>
                  edit(item.id, { answer: event.target.value })
                }
              />
            </div>
            <label className="switch">
              <small>{item.published ? "Tampil" : "Disembunyikan"}</small>
              <input
                type="checkbox"
                aria-label="Tampil di website"
                checked={item.published}
                onChange={(event) =>
                  edit(item.id, { published: event.target.checked })
                }
              />
            </label>
            <button
              type="button"
              className="icon-button"
              aria-label="Hapus pertanyaan"
              onClick={() => remove(item)}
            >
              <Icon name="close" />
            </button>
          </>
        )}
      </Sortable>
    </>
  );
}
