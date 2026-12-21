import type { Metadata } from "next";
import {
  EmailLink,
  LegalPage,
  List,
  Section,
  TextLink,
} from "@/components/legal";
import { getSiteConfig } from "@/server/site-config";

const PAGE_PATH = "/syarat-ketentuan";
const LAST_UPDATED = "19 Desember 2026";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan Ketentuan penggunaan situs dan layanan Fourease, software house pembuatan website, aplikasi, dan sistem internal.",
  alternates: { canonical: PAGE_PATH },
  openGraph: { url: PAGE_PATH },
};

export default function SyaratKetentuanPage() {
  const { contactEmail } = getSiteConfig();
  const email = <EmailLink email={contactEmail} />;

  return (
    <LegalPage
      title="Syarat & Ketentuan"
      lastUpdated={LAST_UPDATED}
      intro={
        <p>
          Selamat datang di situs Fourease. Syarat dan Ketentuan ini mengatur
          penggunaan situs fourease.my.id serta hubungan antara Fourease dan
          Anda sebagai pengunjung maupun calon klien. Dengan mengakses situs ini
          atau menghubungi kami, Anda dianggap telah membaca, memahami, dan
          menyetujui seluruh ketentuan di bawah ini.
        </p>
      }
    >
      <Section title="1. Definisi">
        <List
          items={[
            <>
              <strong className="text-ink">Fourease</strong> adalah penyedia
              jasa pengembangan perangkat lunak yang berkedudukan di Pekanbaru,
              Riau, selaku pengelola situs ini.
            </>,
            <>
              <strong className="text-ink">Situs</strong> adalah situs web
              fourease.my.id beserta seluruh halamannya.
            </>,
            <>
              <strong className="text-ink">Layanan</strong> adalah jasa
              pembuatan website, aplikasi web dan mobile, sistem internal, serta
              jasa terkait yang ditawarkan Fourease.
            </>,
            <>
              <strong className="text-ink">Pengguna</strong> adalah setiap orang
              yang mengakses Situs atau menghubungi Fourease.
            </>,
            <>
              <strong className="text-ink">Klien</strong> adalah Pengguna yang
              telah menyepakati perjanjian kerja sama dengan Fourease.
            </>,
            <>
              <strong className="text-ink">Perjanjian Proyek</strong> adalah
              perjanjian tertulis antara Fourease dan Klien yang memuat ruang
              lingkup, biaya, jadwal, dan ketentuan pekerjaan.
            </>,
          ]}
        />
      </Section>

      <Section title="2. Layanan Kami">
        <p>
          Informasi layanan, portofolio, dan contoh tampilan di Situs bersifat
          gambaran umum untuk membantu Anda memahami kemampuan kami. Rincian
          pekerjaan untuk setiap proyek ditentukan bersama dan dituangkan dalam
          Perjanjian Proyek.
        </p>
      </Section>

      <Section title="3. Penggunaan Situs">
        <p>Saat menggunakan Situs, Anda setuju untuk tidak:</p>
        <List
          items={[
            "Memberikan informasi palsu atau menggunakan identitas pihak lain",
            "Mengirimkan spam, konten yang melanggar hukum, atau konten yang merugikan pihak lain melalui formulir maupun kanal komunikasi kami",
            "Mencoba mengakses sistem, server, atau data kami tanpa izin",
            "Mengganggu ketersediaan atau kinerja Situs, termasuk melalui pengambilan data secara otomatis dalam jumlah besar",
          ]}
        />
        <p>
          Kami berhak membatasi akses atau mengabaikan permintaan yang melanggar
          ketentuan ini.
        </p>
      </Section>

      <Section title="4. Konsultasi dan Penawaran">
        <List
          items={[
            "Konsultasi awal bertujuan memahami kebutuhan Anda dan tidak menimbulkan kewajiban bagi kedua belah pihak.",
            "Penawaran harga yang kami berikan berlaku selama jangka waktu yang tercantum di dalamnya, dan dapat berubah apabila kebutuhan proyek berubah.",
            "Penawaran dan estimasi baru mengikat setelah dituangkan dalam Perjanjian Proyek yang disetujui kedua belah pihak.",
          ]}
        />
      </Section>

      <Section title="5. Perjanjian Proyek">
        <p>
          Ruang lingkup pekerjaan, biaya, tahapan pembayaran, jadwal, masa
          garansi, dan dukungan setelah proyek selesai diatur secara rinci dalam
          Perjanjian Proyek. Apabila terdapat perbedaan antara Syarat dan
          Ketentuan ini dengan Perjanjian Proyek, maka ketentuan dalam
          Perjanjian Proyek yang berlaku.
        </p>
      </Section>

      <Section title="6. Hak Kekayaan Intelektual">
        <List
          items={[
            "Seluruh konten Situs, termasuk logo, nama Fourease, desain, teks, dan gambar, merupakan milik Fourease dan dilindungi oleh peraturan perundang-undangan. Konten tersebut tidak boleh disalin atau digunakan untuk tujuan komersial tanpa izin tertulis dari kami.",
            "Kepemilikan atas hasil pekerjaan proyek, termasuk kode sumber, diatur dalam Perjanjian Proyek.",
            "Fourease dapat menampilkan proyek yang telah selesai sebagai portofolio, kecuali Klien menyatakan keberatan secara tertulis. Data rahasia Klien tidak akan ditampilkan.",
          ]}
        />
      </Section>

      <Section title="7. Kerahasiaan">
        <p>
          Kami menjaga kerahasiaan informasi usaha yang Anda sampaikan selama
          konsultasi maupun pelaksanaan proyek, dan hanya menggunakannya untuk
          keperluan kerja sama dengan Anda. Ketentuan kerahasiaan yang lebih
          rinci dapat diatur dalam Perjanjian Proyek atau perjanjian kerahasiaan
          terpisah.
        </p>
      </Section>

      <Section title="8. Pelindungan Data Pribadi">
        <p>
          Pengumpulan dan penggunaan data pribadi Anda diatur dalam{" "}
          <TextLink href="/kebijakan-privasi">Kebijakan Privasi</TextLink> kami,
          yang merupakan bagian tidak terpisahkan dari Syarat dan Ketentuan ini.
        </p>
      </Section>

      <Section title="9. Batasan Tanggung Jawab">
        <List
          items={[
            "Kami berupaya menjaga agar informasi di Situs akurat dan terkini, namun Situs disediakan sebagaimana adanya tanpa jaminan bahwa Situs akan selalu tersedia tanpa gangguan atau bebas dari kesalahan.",
            "Sepanjang diizinkan oleh hukum yang berlaku, Fourease tidak bertanggung jawab atas kerugian tidak langsung yang timbul dari penggunaan Situs.",
            "Tanggung jawab Fourease atas pelaksanaan proyek diatur dalam Perjanjian Proyek.",
          ]}
        />
      </Section>

      <Section title="10. Tautan ke Layanan Pihak Ketiga">
        <p>
          Situs ini dapat memuat tautan ke layanan pihak ketiga, seperti
          WhatsApp. Layanan tersebut tunduk pada syarat dan kebijakan privasi
          masing-masing, dan Fourease tidak bertanggung jawab atas isi maupun
          praktik pihak ketiga tersebut.
        </p>
      </Section>

      <Section title="11. Keadaan Kahar">
        <p>
          Fourease tidak bertanggung jawab atas keterlambatan atau kegagalan
          layanan yang disebabkan oleh keadaan di luar kendali wajar kami,
          termasuk bencana alam, gangguan infrastruktur atau jaringan internet,
          kebijakan pemerintah, maupun gangguan pada layanan pihak ketiga.
        </p>
      </Section>

      <Section title="12. Hukum yang Berlaku dan Penyelesaian Sengketa">
        <p>
          Syarat dan Ketentuan ini tunduk pada hukum Negara Republik Indonesia.
          Setiap perselisihan akan diselesaikan terlebih dahulu secara
          musyawarah untuk mufakat. Apabila musyawarah tidak mencapai
          kesepakatan, perselisihan akan diselesaikan melalui Pengadilan Negeri
          Pekanbaru, kecuali Perjanjian Proyek menentukan lain.
        </p>
      </Section>

      <Section title="13. Perubahan Ketentuan">
        <p>
          Fourease dapat memperbarui Syarat dan Ketentuan ini dari waktu ke
          waktu. Versi terbaru selalu tersedia di halaman ini dengan tanggal
          pembaruan yang tercantum di bagian atas. Penggunaan Situs setelah
          perubahan berarti Anda menyetujui ketentuan yang telah diperbarui.
        </p>
      </Section>

      <Section title="14. Hubungi Kami">
        <p>
          Apabila Anda memiliki pertanyaan mengenai Syarat dan Ketentuan ini,
          silakan hubungi kami melalui {email}.
        </p>
      </Section>
    </LegalPage>
  );
}
