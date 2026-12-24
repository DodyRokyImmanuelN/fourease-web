"use client";

import { useRef, useState } from "react";
import {
  orderListAction,
  reorderAction,
  type OrderItem,
} from "@/app/admin/(panel)/content-actions";
import { Status, Thumbnail } from "./content-row";
import { Dialog } from "./dialog";
import { Sortable } from "./sortable";
import { toast } from "./toast";

/** Urutan diatur di jendela sendiri, karena daftarnya terbagi per halaman. */
export function OrderButton() {
  const [items, setItems] = useState<OrderItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const changed = useRef(false);

  async function open() {
    setBusy(true);
    try {
      const result = await orderListAction();
      if (result.ok) {
        changed.current = false;
        setItems(result.items);
      } else toast(result.error);
    } catch {
      toast("Koneksi terputus. Coba lagi.");
    }
    setBusy(false);
  }

  async function save() {
    if (!items || !changed.current) return setItems(null);
    setBusy(true);
    try {
      const result = await reorderAction(items.map((item) => item.id));
      toast(result.ok ? "Urutan tersimpan" : result.error);
      if (result.ok) setItems(null);
    } catch {
      toast("Koneksi terputus. Coba lagi.");
    }
    setBusy(false);
  }

  return (
    <>
      <button
        type="button"
        className="button secondary"
        disabled={busy}
        onClick={() => void open()}
      >
        Atur urutan
      </button>
      {items ? (
        <Dialog title="Atur urutan" onClose={() => setItems(null)}>
          <p className="muted">Geser untuk mengatur urutan di website.</p>
          <Sortable
            className="order"
            items={items}
            label={(item) => item.title || "proyek tanpa judul"}
            onChange={(next) => {
              changed.current = true;
              setItems(next);
            }}
          >
            {(item) => (
              <>
                <Thumbnail url={item.cover} />
                <b>{item.title || "Belum ada judul"}</b>
                {item.live ? null : <Status live={false} changed={false} />}
              </>
            )}
          </Sortable>
          <button
            type="button"
            className="button full"
            disabled={busy}
            onClick={() => void save()}
          >
            {busy ? "Menyimpan…" : "Simpan urutan"}
          </button>
        </Dialog>
      ) : null}
    </>
  );
}
