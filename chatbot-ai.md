Membuat asisten WhatsApp AI yang bisa membaca dan menulis data ke Google Sheets secara gratis memang menantang, tapi sangat memungkinkan dengan memanfaatkan **Free Tier** (kuota gratis) dari berbagai layanan pihak ketiga.

Berikut adalah komponen dan langkah-langkah yang Anda butuhkan:

### 1. Komponen Utama (Tech Stack)

Untuk menjalankan sistem ini tanpa biaya langganan bulanan, Anda bisa menggunakan kombinasi berikut:

* **WhatsApp Gateway:** **Evolution API** (Jika punya server sendiri/PC lokal) atau **Green API** (Menyediakan *Developer Plan* gratis dengan limit tertentu).
* **Otak AI:** **Groq Cloud SDK** atau **Google Gemini API**. Keduanya memiliki tier gratis yang sangat mumpuni untuk menjawab pertanyaan pelanggan secara natural.
* **Penghubung (Automation):** **Make.com** (Gratis 1.000 operasi/bulan) atau **n8n** (Jika Anda instal di laptop/PC sendiri, ini 100% gratis tanpa batas).
* **Database:** **Google Sheets** (100% gratis).

---

### 2. Alur Kerja Sistem (Workflow)

1. **Pesan Masuk:** Pelanggan mengirim pesan ke WhatsApp.
2. **Webhook:** Pesan diteruskan oleh Gateway ke alat otomasi (Make/n8n).
3. **Logika AI:** Pesan dikirim ke AI (Gemini/Groq). Anda harus memberikan instruksi (System Prompt) seperti: *"Kamu adalah asisten toko. Jika user ingin input data, berikan format [Nama, Order]."*
4. **Eksekusi Data:**
* Jika user bertanya  AI menjawab berdasarkan data yang Anda berikan.
* Jika user menginput data  Otomasi akan memasukkan teks tersebut ke baris baru di **Google Sheets**.
* Jika user mengubah data  Otomasi akan mencari baris yang sesuai di Google Sheets dan memperbaruinya.



---

### 3. Langkah-Langkah Pembuatan

#### A. Siapkan Google Sheets

Buat kolom yang rapi, misalnya: `ID`, `Nama Pelanggan`, `Pesanan`, `Status`. Ini akan berfungsi sebagai database sederhana Anda.

#### B. Dapatkan API Key AI

Daftar di [Google AI Studio](https://aistudio.google.com/) untuk mendapatkan API Key Gemini secara gratis. Ini akan digunakan sebagai "otak" yang memproses bahasa manusia menjadi perintah data.

#### C. Gunakan Make.com atau n8n

Ini adalah bagian tersulit tapi terpenting. Anda perlu membuat skenario:

1. **Trigger:** Watch for new messages (WhatsApp).
2. **Router:** Memisahkan apakah pesan itu sekadar pertanyaan atau instruksi input data.
3. **Google Sheets Tool:** Pilih modul "Add Row" untuk input atau "Update Row" untuk mengubah data.

#### D. Menghubungkan ke WhatsApp

Jika ingin benar-benar gratis dan tidak ingin menyewa server (VPS), Anda bisa menjalankan **Evolution API** di Docker laptop Anda sendiri. Namun, konsekuensinya laptop harus selalu menyala agar bot merespon.

---

### Tantangan yang Harus Diperhatikan

* **Limit Gratisan:** Layanan seperti Make.com membatasi jumlah pesan. Jika chat pelanggan sangat banyak (lebih dari 1.000 langkah sebulan), Anda harus pindah ke **n8n** yang diinstal di PC sendiri agar tetap gratis.
* **Keamanan Data:** Karena menggunakan Google Sheets, pastikan integrasi API Anda aman dan tidak disebarkan kuncinya.
* **Format Pesan:** AI harus dilatih agar mengerti kapan user sedang "bertanya" dan kapan user sedang "mengisi formulir".

Apakah Anda ingin saya buatkan draf **System Prompt** (instruksi perintah) untuk AI-nya agar dia mengerti cara membedakan antara menjawab pertanyaan dan menginput data ke Spreadsheet?