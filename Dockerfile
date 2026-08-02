# =============================================================================
# DMD API — Multi-stage Dockerfile
# =============================================================================
#
# Strategi multi-stage dipisah menjadi 3 stage dengan tujuan:
#   1. deps   — install semua dependency (locked)
#   2. build  — generate Prisma client dari schema
#   3. prod   — runtime image seminimal mungkin (hanya file yg diperlukan)
#
# Semua environment variable (DATABASE_URL, APP_PORT, dll) dibaca
# saat container berjalan (runtime), tidak ada yang di-hardcode.
# =============================================================================

# Stage 1: deps
# ---------------
# Fungsi: Install semua dependency berdasarkan lockfile (bun.lock).
# DevDependencies seperti "prisma" CLI tetap diinstall karena diperlukan
# di stage build untuk generate Prisma client. Stage ini jadi base layer
# agar installasi cukup sekali dan bisa dipakai ulang oleh stage berikutnya.
FROM oven/bun:1 AS deps
WORKDIR /app

# Copy file manifest dependency saja — memanfaatkan Docker layer cache
# agar install tidak perlu diulang selama package.json & bun.lock tidak berubah
COPY package.json bun.lock ./

RUN bun install --frozen-lockfile

# Stage 2: build
# ---------------
# Fungsi: Menyalin source code dan Prisma schema, lalu menjalankan
# `prisma generate` untuk membangkitkan Prisma Client.
# Karena Bun bisa menjalankan TypeScript langsung (noEmit=true),
# tidak ada proses kompilasi/transpile tambahan.
FROM deps AS build
WORKDIR /app

# Copy seluruh source code dan konfigurasi proyek
COPY src ./src
COPY prisma ./prisma
COPY tsconfig.json ./

# Generate Prisma Client berdasarkan schema
# Output masuk ke node_modules/.prisma/client
RUN bunx prisma generate

# Stage 3: prod
# --------------
# Fungsi: Runtime image yang seminimal mungkin.
# Hanya menyalin file yang benar-benar diperlukan dari stage build:
#   - node_modules (sudah termasuk Prisma Client hasil generate)
#   - src/        (kode TypeScript — dijalankan langsung oleh Bun)
#   - prisma/     (schema + migrasi, opsional untuk deploy migrate di runtime)
#
# Tidak ada secret atau konfigurasi yang di-bake ke image.
# Semua env variable (DATABASE_URL, APP_PORT, dll.) dibaca dari
# environment container saat runtime.
FROM oven/bun:1 AS prod
WORKDIR /app

# Buat user non-root untuk security best-practice
RUN addgroup --system --gid 1001 appuser && \
    adduser --system --uid 1001 --ingroup appuser appuser

# Copy hanya file yang dibutuhkan dari stage build
COPY --from=build --chown=appuser:appuser /app/node_modules ./node_modules
COPY --from=build --chown=appuser:appuser /app/src ./src
COPY --from=build --chown=appuser:appuser /app/prisma ./prisma

# Expose port default (bisa di-override via APP_PORT)
EXPOSE 3000

# Jalankan sebagai non-root user
USER appuser

# Semua env variable dibaca saat runtime — tidak ada yg di-hardcode
CMD ["bun", "src/index.ts"]