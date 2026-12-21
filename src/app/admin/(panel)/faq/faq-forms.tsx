"use client";

import { useActionState, useEffect, useRef } from "react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { inputClass } from "@/components/admin/page-title";
import { Alert, SubmitButton } from "@/components/admin/ui";
import type { Faq } from "@/content/faqs";
import {
  deleteFaqAction,
  moveFaqAction,
  saveFaqAction,
  type FaqFormState,
} from "./actions";

export function FaqItem({
  faq,
  first,
  last,
}: {
  faq: Faq;
  first: boolean;
  last: boolean;
}) {
  const [state, action] = useActionState<FaqFormState, FormData>(
    saveFaqAction,
    {},
  );
  return (
    <li className="border-line rounded-2xl border bg-white p-5">
      <form action={action} className="space-y-3">
        <input type="hidden" name="id" value={faq.id} />
        <input
          name="question"
          required
          maxLength={300}
          defaultValue={faq.question}
          aria-label="Pertanyaan"
          className={`${inputClass} mt-0 font-semibold`}
        />
        <textarea
          name="answer"
          required
          maxLength={2000}
          rows={3}
          defaultValue={faq.answer}
          aria-label="Jawaban"
          className={inputClass}
        />
        <div className="flex flex-wrap items-center gap-4 text-[14px]">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              name="published"
              defaultChecked={faq.published}
              className="accent-brand size-4"
            />
            Tampil di website
          </label>
          <SubmitButton variant="secondary" pendingText="Menyimpan...">
            Simpan
          </SubmitButton>
          {state.success ? (
            <span className="text-brand">{state.success}</span>
          ) : null}
          {state.error ? (
            <span className="text-red-700">{state.error}</span>
          ) : null}
        </div>
      </form>
      <div className="border-line mt-4 flex flex-wrap items-center gap-3 border-t pt-3 text-[14px]">
        <form action={moveFaqAction}>
          <input type="hidden" name="id" value={faq.id} />
          <input type="hidden" name="direction" value="up" />
          <button
            type="submit"
            disabled={first}
            className="hover:text-brand font-medium disabled:opacity-30"
          >
            ↑ Naik
          </button>
        </form>
        <form action={moveFaqAction}>
          <input type="hidden" name="id" value={faq.id} />
          <input type="hidden" name="direction" value="down" />
          <button
            type="submit"
            disabled={last}
            className="hover:text-brand font-medium disabled:opacity-30"
          >
            ↓ Turun
          </button>
        </form>
        <form action={deleteFaqAction} className="ml-auto">
          <input type="hidden" name="id" value={faq.id} />
          <ConfirmButton message="Hapus pertanyaan ini?">Hapus</ConfirmButton>
        </form>
      </div>
    </li>
  );
}

export function NewFaqForm() {
  const form = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState<FaqFormState, FormData>(
    saveFaqAction,
    {},
  );
  useEffect(() => {
    if (state.success) form.current?.reset();
  }, [state]);
  return (
    <form
      ref={form}
      action={action}
      className="border-line space-y-3 rounded-2xl border border-dashed bg-white p-5"
    >
      <p className="font-bold">Tambah pertanyaan</p>
      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}
      <input
        name="question"
        required
        maxLength={300}
        placeholder="Pertanyaan"
        className={`${inputClass} mt-0`}
      />
      <textarea
        name="answer"
        required
        maxLength={2000}
        rows={3}
        placeholder="Jawaban"
        className={inputClass}
      />
      <label className="flex items-center gap-2 text-[14px]">
        <input
          type="checkbox"
          name="published"
          defaultChecked
          className="accent-brand size-4"
        />
        Tampil di website
      </label>
      <SubmitButton pendingText="Menambahkan...">Tambah</SubmitButton>
    </form>
  );
}
