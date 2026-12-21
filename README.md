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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
