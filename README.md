# whatsapp-bot

Bot WhatsApp (`chandra_bot`) berbasis **Baileys** dan **Node.js** â€” kerangka minimal yang siap dikembangkan untuk auto-reply dan otomasi pesan.

## Kebutuhan

- Node.js >= 20, atau
- Docker + Docker Compose

## Menjalankan

**Dengan Docker (disarankan):**

```bash
docker compose up -d
docker compose logs -f chandra_bot    # pindai QR code yang muncul
```

**Tanpa Docker:**

```bash
npm install
npm start        # atau: npm run dev (hot-reload via nodemon)
```

Saat pertama dijalankan, QR code login WhatsApp akan tampil di terminal. Sesi tersimpan di `./session`, jadi scan hanya perlu sekali.

## Struktur

```
core/        logic bot dan command handler
index.js     entry point
Dockerfile   image bot
```

## Konfigurasi

Salin variabel yang dibutuhkan ke `.env` (dibaca lewat `dotenv`). Timezone default container: `Asia/Jakarta`.

## Versi lanjutan

Untuk versi dengan dashboard web, REST API, dan database MySQL, lihat repo `chandra_it`.

## Lisensi

MIT
