# WhatsApp CS AI Chatbot

Asisten WhatsApp AI yang dapat membaca dan menulis data ke Google Sheets. Menggunakan **Evolution API** untuk WhatsApp, **Google Gemini** untuk AI, dan **Google Sheets** sebagai database.

## ✨ Fitur

- 🤖 **AI Customer Service** - Menjawab pertanyaan pelanggan secara natural
- 📝 **Input Pesanan** - Mencatat pesanan baru ke Google Sheets
- 🔍 **Cek Status** - Mengecek status pesanan pelanggan
- 📊 **Update Data** - Memperbarui informasi pesanan
- 🔄 **Real-time** - Respons otomatis 24/7

## 🏗️ Arsitektur

```
WhatsApp → Evolution API → Webhook (Express) → Gemini AI → Google Sheets
```

## 🚀 Quick Start

### 1. Clone & Install

```bash
cd chatbot-ai
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
# Edit .env dengan API keys Anda
```

### 3. Dapatkan API Keys

| Service | URL | Keterangan |
|---------|-----|------------|
| Gemini API | [Google AI Studio](https://aistudio.google.com/) | Gratis, klik "Get API Key" |
| Google Sheets | [Cloud Console](https://console.cloud.google.com/) | Buat Service Account |
| Evolution API | Self-hosted | Jalankan via Docker |

### 4. Setup Google Sheets

1. Buat Google Sheet baru
2. Buat tab dengan nama **"Orders"**
3. Share sheet ke email Service Account
4. Copy Sheet ID dari URL: `https://docs.google.com/spreadsheets/d/{SHEET_ID}/edit`

### 5. Jalankan dengan Docker (Recommended)

```bash
# Start semua services
docker-compose up -d

# Lihat logs
docker-compose logs -f chatbot
```

### 6. Atau Jalankan Lokal

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📱 Menghubungkan WhatsApp

1. Buka Evolution API dashboard: `http://localhost:8080`
2. Buat instance baru dengan nama yang sama di `.env`
3. Scan QR code dengan WhatsApp Anda
4. Mulai terima pesan!

## 🔧 Konfigurasi

Edit file `.env`:

```env
# WhatsApp Gateway
EVOLUTION_API_URL=http://localhost:8080
EVOLUTION_API_KEY=your_api_key
EVOLUTION_INSTANCE_NAME=my_bot

# Google Gemini AI
GEMINI_API_KEY=your_gemini_key

# Google Sheets
GOOGLE_SHEETS_ID=your_sheet_id
GOOGLE_SERVICE_ACCOUNT_EMAIL=bot@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

## 📝 Contoh Percakapan

**User:** "Halo"  
**Bot:** "Halo! 👋 Selamat datang. Ada yang bisa saya bantu?"

**User:** "Saya mau pesan sepatu Nike ukuran 42, nama Budi, alamat Jakarta"  
**Bot:** "Pesanan sepatu Nike ukuran 42 untuk kak Budi sudah dicatat! 📦 ID: ORD-1234567890"

**User:** "Cek pesanan Budi"  
**Bot:** "📦 Hasil Pencarian:\n1. ID: ORD-1234567890\n   Pesanan: Sepatu Nike ukuran 42\n   Status: Pending"

## 📁 Struktur Folder

```
chatbot-ai/
├── src/
│   ├── index.js           # Entry point
│   ├── whatsapp/
│   │   ├── client.js      # WhatsApp API client
│   │   └── webhook.js     # Message parser
│   ├── ai/
│   │   ├── gemini.js      # Gemini AI client
│   │   └── prompts.js     # System prompts
│   ├── sheets/
│   │   └── client.js      # Google Sheets client
│   └── router/
│       └── intentRouter.js # Intent routing
├── .env.example
├── docker-compose.yml
├── Dockerfile
└── package.json
```

## ⚠️ Limitasi

- **Evolution API**: Laptop/server harus menyala 24/7
- **Gemini Free Tier**: 60 requests/menit
- **Google Sheets**: Tidak cocok untuk >10.000 data

## 📄 License

MIT
