# Database BEO (GitHub Pages)

Folder ini berfungsi sebagai database terpusat untuk menyimpan **detail BEO** sekaligus **file PDF/foto BEO asli** agar bisa dibuka bersama di semua HP dan PC lewat link GitHub Pages (`https://fbrayz.github.io/fnb-portal/`).

## Struktur Folder
- `database/beo-records.js` — Data terstruktur seluruh BEO (otomatis dibaca oleh website).
- `database/beo-database.json` — Salinan cadangan format JSON.
- `database/pdfs/` — Tempat menaruh file PDF / foto BEO asli.

## Cara Menambah / Memperbarui BEO ke GitHub (3 Langkah)
1. Buka tab **Upload & Database BEO** di portal, upload PDF/foto BEO, cek hasil isian form, lalu klik **Simpan ke Database BEO**.
2. Klik tombol **☁ Export beo-records.js (GitHub)** di kanan atas halaman BEO — browser akan mengunduh file `beo-records.js` terbaru.
3. Di repository GitHub (`fbrayz/fnb-portal`):
   - Upload `beo-records.js` ke dalam folder **`database/`** (timpa yang lama).
   - Upload file PDF/foto BEO aslinya ke dalam folder **`database/pdfs/`** dengan **nama file yang sama persis**.
   - Klik **Commit changes**, tunggu 1–2 menit, lalu refresh website.

Setelah itu, seluruh HP/PC tim F&B otomatis melihat detail BEO, daftar menu Food Tag, dan bisa langsung membuka file PDF aslinya.

> **Catatan keamanan:** GitHub Pages gratis bersifat **publik**. Jika suatu BEO berisi nomor rekening pribadi, alamat rumah, atau data sensitif lain, sebaiknya tutupi/sensor bagian tersebut sebelum meng-upload PDF ke repository publik.
