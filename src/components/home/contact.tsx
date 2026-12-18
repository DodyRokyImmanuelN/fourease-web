import { MarkO } from "@/components/mark-o";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { getSiteConfig } from "@/server/site-config";

const services = [
  "Website & Company Profile",
  "Aplikasi Web & Mobile",
  "Sistem Internal",
  "Belum tahu, ingin konsultasi dulu",
];

const inputClass =
  "h-12 rounded-lg border border-[#cbd4ce] bg-white px-3.5 font-normal focus:border-brand focus:outline-2 focus:outline-brand/30";

export function Contact() {
  const { whatsappNumber, contactEmail } = getSiteConfig();
  const whatsappUrl = buildWhatsAppUrl(
    whatsappNumber,
    "Halo Fourease, saya ingin konsultasi.",
  );

  return (
    <section
      id="kontak"
      className="bg-sand scroll-mt-20 px-6 pt-24 pb-28 md:px-8"
    >
      <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-18">
        <div>
          <h2 className="text-[clamp(32px,3.4vw,46px)] leading-[1.12] font-bold tracking-[-0.025em]">
            Konsultasikan kebutuhan Anda
          </h2>
          <p className="text-muted mt-3.5 max-w-[420px]">
            Isi formulir berikut. Admin kami akan menghubungi Anda paling lambat
            1x24 jam di hari kerja untuk menjadwalkan konsultasi.
          </p>
          <ul className="mt-8 flex flex-col gap-3.5">
            <li className="flex gap-3">
              <MarkO className="text-brand mt-1.5 size-3.5 shrink-0" />
              Konsultasi lewat telepon, video call, atau tatap muka
            </li>
            <li className="flex gap-3">
              <MarkO className="text-brand mt-1.5 size-3.5 shrink-0" />
              Data Anda hanya dipakai untuk menghubungi Anda
            </li>
          </ul>
          <div className="text-brand mt-9 flex flex-wrap gap-x-8 gap-y-3 font-semibold">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Chat WhatsApp <span aria-hidden="true">→</span>
            </a>
            <a href={`mailto:${contactEmail}`} className="hover:underline">
              Kirim email <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        <form className="border-line grid gap-x-5 gap-y-5 rounded-2xl border bg-white p-6 sm:grid-cols-2 md:p-9">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Nama
            <input
              name="nama"
              type="text"
              autoComplete="name"
              required
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Nama usaha
            <input
              name="usaha"
              type="text"
              autoComplete="organization"
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Nomor WhatsApp atau email
            <input name="kontak" type="text" required className={inputClass} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            Layanan yang dibutuhkan
            <select
              name="layanan"
              className={inputClass}
              defaultValue={services[3]}
            >
              {services.map((service) => (
                <option key={service}>{service}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
            Ceritakan kebutuhan Anda
            <textarea
              name="cerita"
              rows={5}
              required
              placeholder="Contoh: stok di gudang sering tidak sesuai dengan catatan kasir."
              className="focus:border-brand focus:outline-brand/30 rounded-lg border border-[#cbd4ce] px-3.5 py-3 font-normal focus:outline-2"
            />
          </label>
          <label className="text-muted flex items-start gap-3 text-sm sm:col-span-2">
            <input
              name="setuju"
              type="checkbox"
              required
              className="accent-brand mt-0.5 size-4.5 shrink-0"
            />
            Saya setuju data ini digunakan Fourease untuk menghubungi saya
            terkait konsultasi ini, sesuai Pemberitahuan Privasi.
          </label>
          <button
            type="button"
            className="bg-brand hover:bg-brand-dark h-13 justify-self-start rounded-lg px-7 font-semibold text-white transition-colors sm:col-span-2"
          >
            Kirim Permintaan Konsultasi
          </button>
        </form>
      </div>
    </section>
  );
}
