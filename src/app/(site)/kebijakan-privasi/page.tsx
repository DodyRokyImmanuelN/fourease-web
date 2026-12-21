import type { Metadata } from "next";
import {
  EmailLink,
  LegalPage,
  List,
  Section,
  SubTitle,
  TextLink,
} from "@/components/legal";
import { getSiteConfig } from "@/server/site-config";

const PAGE_PATH = "/kebijakan-privasi";
const LAST_UPDATED = "19 Desember 2026";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan Privasi Fourease: data yang kami kumpulkan, tujuan penggunaannya, cara kami melindunginya, dan hak Anda sebagai pemilik data.",
  alternates: { canonical: PAGE_PATH },
  openGraph: { url: PAGE_PATH },
};

export default function KebijakanPrivasiPage() {
  const { contactEmail } = getSiteConfig();
  const email = <EmailLink email={contactEmail} />;

  return (
    <LegalPage
      title="Kebijakan Privasi"
      lastUpdated={LAST_UPDATED}
      intro={
        <p>
          Fourease menghargai kepercayaan Anda dan berkomitmen melindungi data
          pribadi yang Anda berikan kepada kami. Kebijakan Privasi ini
          menjelaskan bagaimana Fourease mengumpulkan, menggunakan, menyimpan,
          dan melindungi data pribadi Anda, serta hak-hak yang Anda miliki atas
          data tersebut. Kebijakan ini disusun dengan mengacu pada Undang-Undang
          Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi. Ketentuan
          penggunaan situs dan layanan kami diatur dalam{" "}
          <TextLink href="/syarat-ketentuan">Syarat &amp; Ketentuan</TextLink>.
        </p>
      }
    >
      <Section title="1. Ruang Lingkup">
        <p>
          Kebijakan ini berlaku untuk seluruh data pribadi yang kami peroleh
          melalui situs fourease.my.id, formulir konsultasi, serta komunikasi
          dengan kami melalui WhatsApp maupun email, termasuk selama pelaksanaan
          proyek bersama klien.
        </p>
      </Section>

      <Section title="2. Data yang Kami Kumpulkan">
        <p>
          Kami hanya mengumpulkan data yang Anda berikan secara sukarela, yang
          meliputi:
        </p>
        <SubTitle>a. Data identitas dan kontak</SubTitle>
        <List
          items={["Nama dan nama usaha", "Nomor WhatsApp", "Alamat email"]}
        />
        <SubTitle>b. Data kebutuhan proyek</SubTitle>
        <List
          items={[
            "Jenis layanan yang diminati",
            "Deskripsi kebutuhan dan isi pesan",
            "Perkiraan anggaran",
          ]}
        />
        <SubTitle>c. Data teknis</SubTitle>
        <p>
          Untuk menjaga keamanan dan keandalan layanan, server kami mencatat
          informasi teknis terbatas seperti waktu akses dan catatan kesalahan
          sistem. Catatan ini diperbarui secara berkala dan tidak digunakan
          untuk membuat profil pengunjung.
        </p>
      </Section>

      <Section title="3. Tujuan Penggunaan Data">
        <p>Data Anda kami gunakan untuk:</p>
        <List
          items={[
            "Menanggapi permintaan konsultasi dan pertanyaan Anda",
            "Memahami kebutuhan Anda serta menyusun usulan dan penawaran harga",
            "Melaksanakan proyek dan menjaga komunikasi selama kerja sama",
            "Menangani keluhan atau permintaan terkait data pribadi",
            "Memenuhi kewajiban hukum yang berlaku",
          ]}
        />
        <p>
          Kami tidak menggunakan data Anda untuk keperluan iklan dan tidak
          mengirimkan materi promosi tanpa persetujuan Anda.
        </p>
      </Section>

      <Section title="4. Dasar Pemrosesan">
        <p>
          Kami memproses data pribadi Anda berdasarkan persetujuan yang Anda
          berikan saat mengirim formulir atau menghubungi kami, serta untuk
          melaksanakan perjanjian kerja sama apabila Anda menjadi klien kami.
        </p>
      </Section>

      <Section title="5. Penggunaan Teknologi Kecerdasan Buatan">
        <p>
          Untuk mempercepat layanan, kami menggunakan sistem kecerdasan buatan
          (AI) internal yang membantu tim kami merangkum kebutuhan dan
          menyiapkan draf tanggapan. Dalam penggunaannya, kami menerapkan
          prinsip berikut:
        </p>
        <List
          items={[
            "Nomor WhatsApp dan alamat email Anda tidak diproses oleh sistem AI.",
            "Kami hanya menggunakan penyedia layanan AI yang tidak memakai data pelanggan untuk melatih model mereka.",
            "Setiap tanggapan diperiksa dan dikirim oleh tim kami. Keputusan yang menyangkut Anda, termasuk penawaran harga, selalu diambil oleh manusia.",
          ]}
        />
      </Section>

      <Section title="6. Cookie dan Teknologi Pelacakan">
        <p>
          Situs kami saat ini tidak menggunakan cookie untuk iklan, analitik,
          maupun pelacakan pengunjung. Apabila kelak kami menggunakannya,
          kebijakan ini akan diperbarui terlebih dahulu.
        </p>
      </Section>

      <Section title="7. Pengungkapan kepada Pihak Ketiga">
        <p>
          Kami tidak menjual, menyewakan, atau memperdagangkan data pribadi
          Anda. Data hanya dapat diproses oleh pihak ketiga berikut, sebatas
          yang diperlukan untuk menjalankan layanan kami:
        </p>
        <List
          items={[
            "Penyedia infrastruktur server dan penyimpanan data",
            "Penyedia layanan AI sebagaimana dijelaskan pada bagian 5",
            "Penyedia layanan email dan komunikasi",
            "Pihak berwenang, apabila diwajibkan oleh peraturan perundang-undangan",
          ]}
        />
        <p>
          Sebagian penyedia layanan tersebut dapat memproses data di luar
          wilayah Indonesia. Dalam hal ini, kami memastikan penyedia yang kami
          gunakan menerapkan standar pelindungan data yang memadai.
        </p>
      </Section>

      <Section title="8. Penyimpanan dan Keamanan Data">
        <p>
          Data pribadi Anda disimpan di server yang berlokasi di Indonesia. Kami
          menerapkan langkah-langkah pengamanan yang wajar, antara lain:
        </p>
        <List
          items={[
            "Enkripsi data kontak sebelum disimpan",
            "Pencadangan data secara berkala dalam bentuk terenkripsi",
            "Pembatasan akses hanya bagi anggota tim yang memerlukan",
            "Pencatatan setiap perubahan status data",
          ]}
        />
        <p>
          Meskipun demikian, tidak ada metode penyimpanan atau transmisi
          elektronik yang sepenuhnya bebas risiko. Apabila terjadi kegagalan
          pelindungan data, kami akan memberitahukannya kepada Anda sesuai
          ketentuan yang berlaku.
        </p>
      </Section>

      <Section title="9. Masa Penyimpanan Data">
        <List
          items={[
            "Data calon klien yang tidak berlanjut menjadi kerja sama akan dianonimkan paling lambat 12 bulan setelah komunikasi terakhir.",
            "Data klien disimpan selama kerja sama dan masa dukungan berlangsung, serta selama diwajibkan oleh peraturan yang berlaku.",
            "Data cadangan dihapus secara otomatis sesuai jadwal pencadangan, paling lama dalam 60 hari.",
          ]}
        />
      </Section>

      <Section title="10. Hak Anda">
        <p>Sesuai Undang-Undang Pelindungan Data Pribadi, Anda berhak untuk:</p>
        <List
          items={[
            "Mendapatkan informasi tentang data pribadi Anda yang kami simpan",
            "Mengakses dan memperoleh salinan data pribadi Anda",
            "Memperbaiki atau memperbarui data yang tidak akurat",
            "Meminta penghapusan atau penganoniman data pribadi Anda",
            "Menarik kembali persetujuan pemrosesan data",
            "Mengajukan keberatan atau keluhan kepada otoritas yang berwenang",
          ]}
        />
        <p>
          Untuk menggunakan hak tersebut, silakan hubungi kami melalui {email}.
          Kami akan menanggapi permintaan Anda paling lambat 3 x 24 jam sejak
          permintaan diterima.
        </p>
      </Section>

      <Section title="11. Data Anak">
        <p>
          Layanan kami ditujukan bagi pelaku usaha dan tidak ditujukan bagi anak
          di bawah usia 18 tahun. Apabila kami mengetahui telah menerima data
          pribadi anak tanpa persetujuan orang tua atau wali, data tersebut akan
          segera kami hapus.
        </p>
      </Section>

      <Section title="12. Layanan Google">
        <p>
          Fourease menggunakan aplikasi internal &quot;Fourease Backup&quot;
          untuk menyimpan cadangan data terenkripsi di akun Google Drive milik
          Fourease. Aplikasi ini hanya dapat mengakses berkas yang dibuatnya
          sendiri, tidak digunakan oleh pengunjung situs, dan tidak mengakses
          akun Google milik pihak lain.
        </p>
      </Section>

      <Section title="13. Perubahan Kebijakan">
        <p>
          Kebijakan Privasi ini dapat diperbarui dari waktu ke waktu. Tanggal
          pembaruan terakhir tercantum di bagian atas halaman ini. Untuk
          perubahan yang bersifat penting, kami akan memberitahukannya kepada
          klien melalui email atau WhatsApp.
        </p>
      </Section>

      <Section title="14. Hubungi Kami">
        <p>
          Apabila Anda memiliki pertanyaan, keluhan, atau permintaan terkait
          data pribadi, silakan hubungi kami melalui {email}.
        </p>
      </Section>
    </LegalPage>
  );
}
