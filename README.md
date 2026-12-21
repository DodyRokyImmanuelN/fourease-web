This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Database (admin, portofolio, artikel)

Website memakai database Postgres `fourease_web` (schema `web`) dengan dua user:
`web_owner` (hanya untuk migrasi) dan `web_app` (dipakai website saat berjalan).

Di laptop:

1. Terminal 1: `npm run db:dev` (Postgres lokal di port 5433, biarkan terbuka).
2. Salin dua baris `DATABASE_URL` dan `DATABASE_OWNER_URL` yang ditampilkan ke `.env.local`.
3. Terminal 2: `npm run dev`. Cek `http://localhost:3000/api/health`.

Migrasi baru dibuat sebagai file baru di `src/db/migrations/` lalu didaftarkan di
`src/db/migrations/index.ts`. Migrasi yang sudah jalan di server tidak boleh diedit.

Di server (`/opt/fourease`): `web-db-bootstrap.sh` sekali di awal, lalu migrasi
dijalankan otomatis oleh `deploy.sh` setiap deploy (manual: `./web-migrate.sh`).

## Admin panel (`/admin`)

Login memakai email + password + 2FA (aplikasi authenticator), wajib untuk semua akun.
Tidak ada halaman daftar: akun dibuat dari terminal.

Di laptop (setelah `npm run db:dev` jalan dan `.env.local` berisi `ADMIN_ENCRYPTION_KEY`):

```bash
npm run admin -- buat        # buat akun admin
npm run admin -- daftar      # lihat semua akun
```

Di server (`/opt/fourease`):

```bash
docker compose run --rm web node admin.mjs buat
docker compose run --rm web node admin.mjs daftar
docker compose run --rm web node admin.mjs impor-portofolio  # pindahkan 2 proyek awal ke database (sekali)
docker compose run --rm web node admin.mjs reset-2fa email@contoh.com      # HP hilang & kode cadangan hilang
docker compose run --rm web node admin.mjs reset-password email@contoh.com
docker compose run --rm web node admin.mjs nonaktifkan email@contoh.com
```

Isi panel: Portofolio, Artikel (editor visual Tiptap), FAQ, Media, dan khusus admin:
Halaman legal (setiap simpan = versi baru, riwayat tidak bisa diubah), Pengguna, Log.
Konten publik dibaca dari database lalu di-cache; cache diperbarui seketika saat konten
disimpan di admin. Kalau database tidak bisa dibaca (misalnya di CI), website memakai
konten bawaan di `src/content/seed/`.

Gambar yang diunggah di `/admin/media` diubah ke WebP (maksimal 2400 px, tanpa EXIF/GPS),
disimpan di `MEDIA_DIR` (laptop: `.local-media/`, server: volume `fourease_web_media`),
dan disajikan di `/media/<nama-file>.webp`. Volume ini ikut backup harian.

`ADMIN_ENCRYPTION_KEY` mengenkripsi rahasia 2FA. Jangan diganti setelah dipakai:
semua 2FA admin harus diaktifkan ulang (lewat `reset-2fa`).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
