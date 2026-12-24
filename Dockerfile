# syntax=docker/dockerfile:1

# Tahap 1: pasang dependensi
FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Tahap 2: build Next.js
FROM node:26-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Halaman dirender jadi HTML saat build, jadi nilai publik ini harus ada di sini.
ARG SITE_URL
ARG CONTACT_WHATSAPP_NUMBER
ARG CONTACT_EMAIL
ARG NOTIFY_EMAILS
ARG INSTAGRAM_URL
ARG META_PIXEL_ID
ENV SITE_URL=$SITE_URL \
    CONTACT_WHATSAPP_NUMBER=$CONTACT_WHATSAPP_NUMBER \
    CONTACT_EMAIL=$CONTACT_EMAIL \
    NOTIFY_EMAILS=$NOTIFY_EMAILS \
    INSTAGRAM_URL=$INSTAGRAM_URL \
    META_PIXEL_ID=$META_PIXEL_ID

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Skrip migrasi dan alat admin dibundel jadi satu file masing-masing, supaya bisa
# dijalankan di image akhir: node migrate.mjs, node admin.mjs. sharp (pengolah gambar,
# punya file native) tidak dibundel; diambil dari node_modules bawaan Next.js.
RUN BANNER="import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" && \
    npx esbuild scripts/db-migrate.ts --bundle --platform=node --format=esm \
      --target=node22 --external:pg-native --outfile=dist/migrate.mjs "--banner:js=$BANNER" && \
    npx esbuild scripts/admin.ts --bundle --platform=node --format=esm \
      --target=node22 --external:pg-native --external:sharp \
      --outfile=dist/admin.mjs "--banner:js=$BANNER"

# Tahap 3: image akhir yang dijalankan di server
FROM node:26-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

# Folder gambar unggahan admin. Di server dipasang volume Docker di sini; volume baru
# otomatis mewarisi pemilik folder ini, jadi website bisa menulis ke dalamnya.
ENV MEDIA_DIR=/app/media
RUN mkdir -p /app/media && chown nextjs:nodejs /app/media

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/dist/migrate.mjs /app/dist/admin.mjs ./

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/ || exit 1

CMD ["node", "server.js"]