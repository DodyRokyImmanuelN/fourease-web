"use client";

import { useActionState } from "react";
import { inputClass } from "@/components/admin/page-title";
import { RichEditorSplit } from "@/components/admin/rich-editor-split";
import { SaveBar } from "@/components/admin/split-view";
import { Alert, SubmitButton } from "@/components/admin/ui";
import type { Doc } from "@/content/doc";
import { savePageAction, type PageFormState } from "./actions";

export function PageForm({
  slug,
  title,
  content,
}: {
  slug: string;
  title: string;
  content: Doc;
}) {
  const [state, action] = useActionState<PageFormState, FormData>(
    savePageAction,
    {},
  );
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="slug" value={slug} />
      {state.error ? <Alert>{state.error}</Alert> : null}
      <RichEditorSplit title={title} variant="legal" initialContent={content} />
      <label className="block">
        <span className="text-[14px] font-semibold">
          Catatan perubahan (wajib)
        </span>
        <span className="text-muted block text-[13px]">
          Misalnya: &ldquo;Tambah penjelasan penyimpanan data di Google
          Drive&rdquo;. Tersimpan di riwayat versi.
        </span>
        <input name="note" required maxLength={200} className={inputClass} />
      </label>
      <SaveBar>
        <SubmitButton pendingText="Menyimpan...">
          Simpan sebagai versi baru
        </SubmitButton>
      </SaveBar>
    </form>
  );
}
