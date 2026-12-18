"use server";

import {
  FIELDS,
  parseConsultation,
  type ConsultationState,
} from "@/lib/consultation";
import { sendConsultation } from "@/server/send-consultation";

export async function submitConsultation(
  _previousState: ConsultationState,
  formData: FormData,
): Promise<ConsultationState> {
  if (formData.get("website")) {
    return { status: "success" };
  }

  const result = parseConsultation(formData);

  if (!result.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const field = String(issue.path[0]);
      fieldErrors[field] ??= issue.message;
    }
    const values = Object.fromEntries(
      FIELDS.map((field) => [field, String(formData.get(field) ?? "")]),
    );
    return {
      status: "error",
      message: "Periksa kembali isian yang ditandai.",
      fieldErrors,
      values,
    };
  }

  try {
    await sendConsultation(result.data);
    return { status: "success" };
  } catch (error) {
    console.error("[konsultasi] gagal meneruskan permintaan", error);
    return {
      status: "error",
      message:
        "Maaf, permintaan belum terkirim. Coba lagi beberapa saat, atau hubungi kami lewat WhatsApp.",
    };
  }
}
