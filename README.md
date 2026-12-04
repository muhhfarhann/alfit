# AllFit — Program Diet & Mental Health (PWA)

Aplikasi web progresif (PWA) untuk pendampingan **program diet**, **hidrasi**, dan **kesehatan mental** dengan antarmuka responsif bergaya klinik digital (Halodoc-inspired).

## Tech Stack
- **Next.js 16.5** (App Router, Turbopack, Cache Components, Partial Prefetching)
- **React 19** + **TypeScript**
- **Tailwind CSS v4** (`@tailwindcss/turbopack`)
- **Firebase** (Anonymous Auth + Cloud Firestore offline-first sinkronisasi `users/{uid}`)
- **PWA** (`src/app/manifest.ts`, `public/sw.js`, `public/offline.html`, ikon `192x192` & `512x512`)

## Fitur Fase Go-Live
- **Beranda (`/`)**: Ringkasan kalori/air/mood harian, pencarian langsung, grid 8 layanan cepat, check-in mood, program terstruktur, konsultasi preview, skrining stres, dan artikel edukasi.
- **Program Diet (`/diet`)**: Target kalori & estimasi makro, pencatat makanan cepat & kustom, tracker hidrasi, grafik kalori 7 hari, kalkulator BMI, dan inspirasi resep sehat.
- **Mental Health (`/mental`)**: Mood tracker + riwayat 7 hari, panduan latihan napas 4-7-8 interaktif, skrining tingkat stres 5 pertanyaan, jurnal refleksi pribadi, direktori psikolog/konselor, dan lingkar komunitas.
- **Profil (`/profil`)**: Edit profil & target otomatis, status sinkronisasi Firebase, ekspor JSON backup, dan kontrol instalasi PWA.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Salin `.env.example` menjadi `.env.local` jika ingin mengganti konfigurasi Firebase bawaan.

## Persiapan Firebase Console
1. Aktifkan **Authentication -> Sign-in method -> Anonymous**.
2. Aktifkan **Cloud Firestore** dan terapkan aturan keamanan dari file `firestore.rules`:
   ```
   match /users/{userId} {
     allow read, write: if request.auth != null && request.auth.uid == userId;
   }
   ```

## Deploy ke Vercel
1. Hubungkan repository ke [Vercel](https://vercel.com/new) (Framework Preset: **Next.js**).
2. Tambahkan Environment Variables dari `.env.example` (`NEXT_PUBLIC_FIREBASE_*`) di **Project Settings -> Environment Variables**.
3. Deploy — HTTPS otomatis aktif sehingga instalasi PWA dan Service Worker berjalan penuh di production.
