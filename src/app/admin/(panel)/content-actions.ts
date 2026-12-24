"use server";

import { updateTag } from "next/cache";
import { publishArticle, saveArticleDraft } from "@/content/articles";
import { ContentInputError } from "@/content/common";
import {
  DraftConflictError,
  discardDraft,
  moveToTrash,
  restoreFromTrash,
  unpublish,
  type Actor,
  type SavedDraft,
} from "@/content/drafts";
import {
  listProjectsAdmin,
  publishProject,
  reorderProjects,
  saveProjectDraft,
  setHomeProject,
} from "@/content/projects";
import { currentSession, requestInfo } from "@/server/auth/session";
import { getDb } from "@/server/db";
import { TAGS } from "@/server/public-content";

/** Aksi yang sama untuk artikel dan portofolio di halaman admin. */
export type ContentKind = "artikel" | "portofolio";

type Failure = {
  ok: false;
  error: string;
  reason: "login" | "conflict" | "input";
};
export type Result<T = object> = ({ ok: true } & T) | Failure;

const table = (kind: ContentKind) =>
  kind === "artikel" ? "articles" : "projects";

const refresh = (kind: ContentKind) => updateTag(TAGS[table(kind)]);

/**
 * Sesi dicek tanpa redirect: kalau sesi habis saat simpan otomatis, tulisan di
 * layar tidak boleh hilang karena halamannya berpindah ke login.
 */
async function run<T extends object>(
  task: (actor: Actor) => Promise<T>,
): Promise<Result<T>> {
  const session = await currentSession();
  if (!session || session.user.mustChangePassword)
    return {
      ok: false,
      reason: "login",
      error: "Sesi habis. Login lagi di tab baru, lalu lanjutkan di sini.",
    };
  try {
    const { ip } = await requestInfo();
    return { ok: true, ...(await task({ userId: session.user.id, ip })) };
  } catch (error) {
    if (error instanceof ContentInputError)
      return {
        ok: false,
        reason: error instanceof DraftConflictError ? "conflict" : "input",
        error: error.message,
      };
    throw error;
  }
}

export async function saveDraftAction(
  kind: ContentKind,
  input: { id?: string; revision: number; draft: object },
): Promise<Result<SavedDraft>> {
  return run((actor) => {
    const data = {
      id: typeof input.id === "string" ? input.id : undefined,
      revision: Number(input.revision) || 0,
      draft: input.draft as unknown,
      actor,
    };
    return kind === "artikel"
      ? saveArticleDraft(getDb(), data)
      : saveProjectDraft(getDb(), data);
  });
}

export async function publishAction(
  kind: ContentKind,
  input: { id: string; revision: number },
): Promise<Result<{ slug: string }>> {
  return run(async (actor) => {
    const data = {
      id: String(input.id),
      revision: Number(input.revision) || 0,
      actor,
    };
    const slug =
      kind === "artikel"
        ? await publishArticle(getDb(), data)
        : await publishProject(getDb(), data);
    refresh(kind);
    return { slug };
  });
}

export async function discardAction(
  kind: ContentKind,
  id: string,
): Promise<Result> {
  return run(async () => {
    await discardDraft(getDb(), table(kind), String(id));
    refresh(kind);
    return {};
  });
}

export async function unpublishAction(
  kind: ContentKind,
  id: string,
): Promise<Result> {
  return run(async (actor) => {
    await unpublish(getDb(), table(kind), { id: String(id), actor });
    refresh(kind);
    return {};
  });
}

export async function trashAction(
  kind: ContentKind,
  id: string,
): Promise<Result> {
  return run(async (actor) => {
    await moveToTrash(getDb(), table(kind), { id: String(id), actor });
    refresh(kind);
    return {};
  });
}

export async function restoreAction(
  kind: ContentKind,
  id: string,
): Promise<Result> {
  return run(async (actor) => {
    await restoreFromTrash(getDb(), table(kind), { id: String(id), actor });
    refresh(kind);
    return {};
  });
}

export async function setHomeAction(id: string): Promise<Result> {
  return run(async (actor) => {
    await setHomeProject(getDb(), { id: String(id), actor });
    refresh("portofolio");
    return {};
  });
}

export type OrderItem = {
  id: string;
  title: string;
  cover: string | null;
  live: boolean;
};

/** Semua proyek dalam bentuk ringkas, untuk jendela Atur urutan. */
export async function orderListAction(): Promise<
  Result<{ items: OrderItem[] }>
> {
  return run(async () => {
    const list = await listProjectsAdmin(getDb(), { page: 1, perPage: 500 });
    return {
      items: list.items.map(({ id, title, cover, live }) => ({
        id,
        title,
        cover,
        live,
      })),
    };
  });
}

export async function reorderAction(ids: string[]): Promise<Result> {
  return run(async (actor) => {
    await reorderProjects(getDb(), {
      ids: Array.isArray(ids) ? ids.map(String) : [],
      actor,
    });
    refresh("portofolio");
    return {};
  });
}
