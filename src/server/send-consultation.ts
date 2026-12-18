import "server-only";

import type { Consultation } from "@/lib/consultation";

export async function sendConsultation(data: Consultation) {
  const url = process.env.CONSULTATION_WEBHOOK_URL;

  if (!url) {
    console.warn(
      "[konsultasi] CONSULTATION_WEBHOOK_URL belum diisi, permintaan tidak diteruskan.",
    );
    return;
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, dikirimPada: new Date().toISOString() }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Webhook membalas status ${response.status}`);
  }
}
