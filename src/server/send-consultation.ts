import "server-only";

import { randomUUID } from "node:crypto";
import { toIntakePayload, type Consultation } from "@/lib/consultation";

/**
 * Teruskan formulir konsultasi ke sistem agent lewat jaringan internal server
 * (CONSULTATION_WEBHOOK_URL, misalnya http://agents:8080/leads), dengan rahasia bersama.
 */
export async function sendConsultation(data: Consultation) {
  const url = process.env.CONSULTATION_WEBHOOK_URL;
  const secret = process.env.CONSULTATION_WEBHOOK_SECRET;

  if (!url) {
    console.warn(
      "[konsultasi] CONSULTATION_WEBHOOK_URL belum diisi, permintaan tidak diteruskan.",
    );
    return;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (secret) headers.Authorization = `Bearer ${secret}`;

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(
      toIntakePayload(data, data.kirimanId ?? randomUUID(), new Date()),
    ),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Penerima formulir membalas status ${response.status}`);
  }
}
