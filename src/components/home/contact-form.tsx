"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import type { ConsultationState } from "@/lib/consultation";
import { trackPixel } from "@/lib/meta-pixel";
import { NEEDS, onNeedChosen, type Service } from "@/lib/needs";
import { submitConsultation } from "@/server/actions/submit-consultation";

const initialState: ConsultationState = { status: "idle" };
const STEPS = ["Kebutuhan", "Cerita", "Kontak"];
const MIN_STORY = 10;

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span id={id} className="field-error" role="alert">
      {message}
    </span>
  );
}

function Progress({ step, label }: { step: number; label: string }) {
  return (
    <p className="form-progress">
      {STEPS.map((name, i) => (
        <i key={name} data-on={step > i || undefined} />
      ))}
      <span>{label}</span>
    </p>
  );
}

/** Jawaban sebelumnya. Kalau `onBack` diisi, jawabannya bisa ditekan untuk diubah. */
function Answers({
  items,
  onBack,
}: {
  items: string[];
  onBack?: (step: number) => void;
}) {
  return items.map((text, i) =>
    onBack ? (
      <button
        key={i}
        type="button"
        className="answer"
        title="Ubah"
        onClick={() => onBack(i + 1)}
      >
        {text}
      </button>
    ) : (
      <p key={i} className="answer">
        {text}
      </p>
    ),
  );
}

/**
 * Formulir konsultasi bertahap seperti chat: kebutuhan, cerita, lalu kontak.
 * Semua isian tetap satu formulir dan dikirim sekaligus di langkah terakhir.
 */
export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    submitConsultation,
    initialState,
  );
  const [step, setStep] = useState(1);
  const [service, setService] = useState<Service | null>(null);
  const [story, setStory] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [storyError, setStoryError] = useState("");
  const storyRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const shouldFocus = useRef(false);

  const need = NEEDS.find((item) => item.service === service);
  const answers = [need?.label ?? "", story];
  const errors = state.status === "error" ? state.fieldErrors : undefined;
  const values = state.status === "error" ? state.values : undefined;

  useEffect(() => {
    if (state.status === "success") trackPixel("Lead");
  }, [state.status]);

  useEffect(
    () =>
      onNeedChosen((chosen) => {
        setService(chosen);
        setStep(2);
      }),
    [],
  );

  // Pindah fokus hanya kalau pengunjung sendiri yang menekan tombol di formulir.
  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    const field = step === 2 ? storyRef.current : nameRef.current;
    field?.focus({ preventScroll: true });
  }, [step, service]);

  function go(next: number) {
    shouldFocus.current = true;
    setStep(next);
  }

  function continueToContact() {
    if (story.trim().length < MIN_STORY) {
      setStoryError(`Ceritakan sedikit lagi, minimal ${MIN_STORY} huruf.`);
      storyRef.current?.focus();
      return;
    }
    setStoryError("");
    go(3);
  }

  if (state.status === "success") {
    return (
      <div role="status" className="consult">
        <Progress step={3} label="Terkirim" />
        <p className="question">Halo! Lagi butuh apa?</p>
        <Answers items={answers} />
        <p className="question">
          Terima kasih, {name.trim()}! Kami balas paling lambat 1x24 jam di hari
          kerja.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="consult">
      <Progress step={step} label={STEPS[step - 1]} />
      <p className="question" id="tanya-kebutuhan">
        Halo! Lagi butuh apa?
      </p>

      {step < 3 && (
        <div
          role="group"
          aria-labelledby="tanya-kebutuhan"
          className="need-list"
        >
          {NEEDS.map((item) => (
            <button
              key={item.service}
              type="button"
              aria-pressed={item.service === service}
              onClick={() => {
                setService(item.service);
                go(2);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {step === 3 && <Answers items={answers} onBack={go} />}

      <div hidden={step !== 2}>
        <label className="question" htmlFor="cerita">
          {need?.question ?? "Ceritakan kebutuhan Anda"}
        </label>
        <textarea
          ref={storyRef}
          id="cerita"
          name="cerita"
          value={story}
          maxLength={2000}
          aria-invalid={Boolean(storyError || errors?.cerita) || undefined}
          aria-describedby="cerita-error"
          onChange={(event) => {
            setStory(event.target.value);
            setStoryError("");
          }}
        />
        <FieldError id="cerita-error" message={storyError || errors?.cerita} />
        <button type="button" className="btn" onClick={continueToContact}>
          Lanjut isi kontak
        </button>
      </div>

      <div hidden={step !== 3}>
        <p className="question">Siap. Kami hubungi ke mana?</p>
        {state.status === "error" && (
          <p role="alert" className="form-error">
            {state.message}
          </p>
        )}
        <label htmlFor="nama">Nama</label>
        <input
          ref={nameRef}
          id="nama"
          name="nama"
          type="text"
          autoComplete="name"
          value={name}
          aria-invalid={Boolean(errors?.nama) || undefined}
          aria-describedby="nama-error"
          onChange={(event) => setName(event.target.value)}
        />
        <FieldError id="nama-error" message={errors?.nama} />
        <label htmlFor="kontak-isian">WhatsApp atau email</label>
        <input
          id="kontak-isian"
          name="kontak"
          type="text"
          value={contact}
          aria-invalid={Boolean(errors?.kontak) || undefined}
          aria-describedby="kontak-error"
          onChange={(event) => setContact(event.target.value)}
        />
        <FieldError id="kontak-error" message={errors?.kontak} />
        <label className="consent">
          <input
            name="setuju"
            type="checkbox"
            checked={agreed}
            aria-describedby="setuju-error"
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <span>
            Data ini boleh dipakai Fourease untuk membalas konsultasi saya,
            sesuai{" "}
            <Link href="/kebijakan-privasi" target="_blank" rel="noopener">
              Kebijakan Privasi
            </Link>
            .
          </span>
        </label>
        <FieldError id="setuju-error" message={errors?.setuju} />
        <button type="submit" disabled={isPending} className="btn btn-wide">
          {isPending ? "Mengirim…" : "Kirim"}
        </button>
      </div>

      <input type="hidden" name="layanan" value={service ?? ""} />

      {/* ID kiriman dibuat di browser (bukan saat render server) dan tetap sama
          kalau formulir dikirim ulang, supaya tidak ada data ganda. */}
      <input
        type="hidden"
        name="kirimanId"
        defaultValue={values?.kirimanId}
        ref={(input) => {
          if (input && !input.value) input.value = crypto.randomUUID();
        }}
      />

      <div aria-hidden="true" hidden>
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
    </form>
  );
}
