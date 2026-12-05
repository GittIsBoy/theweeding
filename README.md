# Undangan Pernikahan Digital — Umu Huzaemah & M. Romdon Ismail

Undangan pernikahan digital statis bertema **Navy & Gold** yang ringan, responsif di HP/WhatsApp browser, dan bisa di-hosting **100% gratis**.

## Fitur Utama
- **Cover Undangan Fullscreen**: Terkunci hingga tamu menekan tombol **Buka Undangan**.
- **Nama Penerima Dinamis dari URL**:
  - Format Clean Path: `https://domainkamu.com/Sigit` atau `https://domainkamu.com/Bpk-Ahmad`
  - Format Query Param: `https://domainkamu.com/?to=Sigit`
- **Hero Fullscreen**: *The Wedding Of Umu Huzaemah & M. Romdon Ismail*, tanggal acara, hitung mundur (*countdown*), dan animasi **Scroll ke Bawah**.
- **Detail Lengkap Acara**: Bismillah, profil kedua mempelai beserta orang tua, jadwal Akad Nikah & Resepsi, alamat kediaman, tombol **Google Maps** & **Simpan ke Kalender**, serta **Ucapan & Konfirmasi Hadir**.
- **Generator Link & Pesan WhatsApp**: Buka `/generator.html` untuk membuat link undangan dan teks undangan WhatsApp per nama tamu.

## Cara Hosting Gratis

### Opsi 1: Cloudflare Pages / Vercel / Netlify (Direkomendasikan)
Hosting gratis ini mendukung URL bersih `https://domainkamu.com/Sigit` **maupun** `https://domainkamu.com/?to=Sigit` berkat konfigurasi `vercel.json` dan `_redirects`:
1. Upload folder proyek ini ke GitHub (atau drag & drop folder ke dashboard Netlify / Cloudflare Pages).
2. Untuk **Vercel**: import repository GitHub, biarkan *Framework Preset* `Other`, lalu klik **Deploy**.
3. Untuk **Cloudflare Pages**: hubungkan repository GitHub, kosongkan *Build command*, isi *Build output directory* dengan `/`, lalu deploy.
4. Untuk **Netlify**: drag & drop folder `d:\Sigit\TheWeeding` ke [app.netlify.com/drop](https://app.netlify.com/drop).

### Opsi 2: GitHub Pages
1. Push folder ini ke repository GitHub, lalu aktifkan **Settings → Pages → Deploy from branch `main`**.
2. Untuk GitHub Pages, gunakan format URL `https://username.github.io/nama-repo/?to=Sigit`.

## Kustomisasi Cepat
- **Pin Google Maps Akurat**: Buka `index.html`, cari `maps/search/?api=1&query=...` lalu ganti dengan link share lokasi akurat dari Google Maps.
- **Musik Latar (Westlife - Beautiful in White)**: Simpan file MP3 lagu *Westlife - Beautiful in White* Anda dengan nama `beautiful-in-white.mp3` di folder `assets/beautiful-in-white.mp3` (atau langsung di folder utama `d:\Sigit\TheWeeding\beautiful-in-white.mp3`). Jika file MP3 belum ada, undangan otomatis memutar nada ambient lembut bawaan browser agar tidak error.
