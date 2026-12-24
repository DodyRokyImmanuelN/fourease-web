import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/admin/icons";
import { requireSession } from "@/server/auth/session";
import { logoutAction } from "../actions";

export const metadata: Metadata = { title: "Lainnya" };

const GROUPS = [
  {
    title: "Isi website",
    items: [
      ["/admin/faq", "FAQ", "Pertanyaan yang sering diajukan", false],
      ["/admin/media", "Gambar", "Galeri dan keterangan gambar", false],
      [
        "/admin/halaman",
        "Halaman legal",
        "Syarat & Ketentuan dan Kebijakan Privasi",
        true,
      ],
    ],
  },
  {
    title: "Akun dan keamanan",
    items: [
      [
        "/admin/akun",
        "Akun saya",
        "Nama, password, dan perangkat login",
        false,
      ],
      ["/admin/kode-cadangan", "Kode cadangan", "Akses masuk darurat", false],
      ["/admin/pengguna", "Pengguna", "Daftar pengguna dan hak akses", true],
      ["/admin/log", "Log aktivitas", "Riwayat perubahan dan login", true],
    ],
  },
] as const;

export default async function MorePage() {
  const { user } = await requireSession();
  return (
    <>
      <h1>Lainnya</h1>
      {GROUPS.map((group, index) => (
        <section key={group.title} className="menu-list group-list">
          <h2>{group.title}</h2>
          {group.items
            .filter(([, , , adminOnly]) => !adminOnly || user.role === "admin")
            .map(([href, title, text]) => (
              <Link key={href} href={href}>
                <span>
                  {title}
                  <small>{text}</small>
                </span>
                <Icon name="next" />
              </Link>
            ))}
          {index === GROUPS.length - 1 ? (
            <form action={logoutAction}>
              <button>
                <span>
                  Keluar
                  <small>Akhiri sesi di perangkat ini</small>
                </span>
                <Icon name="next" />
              </button>
            </form>
          ) : null}
        </section>
      ))}
    </>
  );
}
