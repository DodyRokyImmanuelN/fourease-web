"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import { SERVICES, type ConsultationState } from "@/lib/consultation";
import { trackPixel } from "@/lib/meta-pixel";
import { submitConsultation } from "@/server/actions/submit-consultation";

const initialState: ConsultationState = { status: "idle" };

const inputClass =
  "h-12 rounded-lg border border-[#ccd6c7] bg-white px-3.5 font-normal focus:border-brand focus:outline-2 focus:outline-brand/30 aria-invalid:border-red-700";

function FieldError({
  name,
  errors,
}: {
  name: string;
  errors?: Record<string, string>;
}) {
  const message = errors?.[name];
  if (!message) return null;
  return (
    <span id={`${name}-error`} className="text-sm text-red-700">
      {message}
    </span>
  );
}

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    submitConsultation,
    initialState,
  );
  const errors = state.status === "error" ? state.fieldErrors : undefined;
  const values = state.status === "error" ? state.values : undefined;

  useEffect(() => {
    if (state.status === "success") trackPixel("Lead");
  }, [state.status]);

  function fieldProps(name: string) {
    const hasError = Boolean(errors?.[name]);
    return {
      name,
      "aria-invalid": hasError || undefined,
      "aria-describedby": hasError ? `${name}-error` : undefined,
    };
  }

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="border-line flex flex-col gap-3.5 rounded-2xl border bg-white p-6 md:p-9"
      >
        <h3 className="text-[26px] leading-[1.25] font-bold tracking-[-0.02em]">
          Terima kasih, permintaan Anda sudah kami terima
        </h3>
        <p className="text-muted">
          Admin kami akan menghubungi Anda lewat WhatsApp atau email paling
          lambat 1x24 jam di hari kerja.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      noValidate
      className="border-line grid gap-5 rounded-2xl border bg-white p-6 sm:grid-cols-2 md:p-9"
    >
      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800 sm:col-span-2"
        >
          {state.message}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Nama
          <input
            {...fieldProps("nama")}
            type="text"
            autoComplete="name"
            defaultValue={values?.nama}
            className={inputClass}
          />
        </label>
        <FieldError name="nama" errors={errors} />
      </div>

      <div className="flex flex-col gap-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Nama usaha
          <input
            {...fieldProps("usaha")}
            type="text"
            autoComplete="organization"
            defaultValue={values?.usaha}
            className={inputClass}
          />
        </label>
        <FieldError name="usaha" errors={errors} />
      </div>

      <div className="flex flex-col gap-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Nomor WhatsApp atau email
          <input
            {...fieldProps("kontak")}
            type="text"
            defaultValue={values?.kontak}
            className={inputClass}
          />
        </label>
        <FieldError name="kontak" errors={errors} />
      </div>

      <div className="flex flex-col gap-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Layanan yang dibutuhkan
          <select
            {...fieldProps("layanan")}
            defaultValue={values?.layanan ?? SERVICES[3]}
            className={inputClass}
          >
            {SERVICES.map((service) => (
              <option key={service}>{service}</option>
            ))}
          </select>
        </label>
        <FieldError name="layanan" errors={errors} />
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2">
        <label className="flex flex-col gap-2 text-sm font-semibold">
          Ceritakan kebutuhan Anda
          <textarea
            {...fieldProps("cerita")}
            rows={5}
            defaultValue={values?.cerita}
            placeholder="Contoh: stok di gudang sering tidak sesuai dengan catatan kasir."
            className="focus:border-brand focus:outline-brand/30 rounded-lg border border-[#ccd6c7] px-3.5 py-3 font-normal focus:outline-2 aria-invalid:border-red-700"
          />
        </label>
        <FieldError name="cerita" errors={errors} />
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2">
        <label className="text-muted flex items-start gap-3 text-sm">
          <input
            {...fieldProps("setuju")}
            type="checkbox"
            defaultChecked={values?.setuju === "on"}
            className="accent-brand mt-0.5 size-4.5 shrink-0"
          />
          <span>
            Saya setuju data ini digunakan Fourease untuk menghubungi saya
            terkait konsultasi ini, sesuai{" "}
            <Link
              href="/kebijakan-privasi"
              target="_blank"
              rel="noopener"
              className="text-brand font-semibold underline underline-offset-2"
            >
              Kebijakan Privasi
            </Link>
            .
          </span>
        </label>
        <FieldError name="setuju" errors={errors} />
      </div>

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

      <div aria-hidden="true" className="hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="bg-brand hover:bg-brand-dark h-13 justify-self-start rounded-lg px-7 font-semibold text-white transition-colors disabled:cursor-progress disabled:opacity-70 sm:col-span-2"
      >
        {isPending ? "Mengirim…" : "Kirim Permintaan Konsultasi"}
      </button>
    </form>
  );
}
