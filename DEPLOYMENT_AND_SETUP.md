# Panduan Setup Neon PostgreSQL + Google Cloud Console (OAuth) + Hosting Vercel

Panduan ini menyiapkan database **Neon (Serverless PostgreSQL)**, autentikasi **Auth.js (`next-auth`) + Google Cloud Console OAuth 2.0**, dan deployment ke **Vercel** (tanpa Docker).

---

## 1. Setup Database & Migrasi SQL di Neon

1. Buat database baru gratis di [Neon Console](https://console.neon.tech/) (atau langsung dari **Vercel Dashboard > Storage > Create Database > Neon**), pilih region terdekat (misal Singapore `aws-ap-southeast-1`).
2. Buka **SQL Editor** di Neon Console lalu jalankan **1 file migrasi** berikut:
   - **`db/migrations/001_init_neon.sql`**
   *(Tidak perlu file seed jika ingin semua data mulai kosong dan diisi oleh Admin lewat UI.)*
3. Salin **Connection String** (`postgresql://...sslmode=require`) dari Neon ke `.env.local` (atau Environment Variables Vercel):
   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   AUTH_SECRET=buat_string_acak_32_karakter_atau_jalankan_npx_auth_secret
   AUTH_TRUST_HOST=true
   ```

---

## 2. Setup Login Google di Google Cloud Console

1. Buka [Google Cloud Console](https://console.cloud.google.com/) dan pilih/buat project baru (misal `kumpul-desa-sukamaju`).
2. Masuk ke **Google Auth Platform > Branding / OAuth Consent Screen**:
   - Nama aplikasi: `KUMPUL.DESA Sukamaju`
   - Scopes: `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`
3. Masuk ke **Clients > Create Client > Web application**:
   - **Authorized JavaScript origins**:
     - `http://localhost:3000`
     - `https://NAMA-PROJECT-KAMU.vercel.app` (tambahkan setelah deploy Vercel)
   - **Authorized redirect URIs**:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://NAMA-PROJECT-KAMU.vercel.app/api/auth/callback/google`
4. Salin **Client ID** dan **Client Secret** ke `.env.local` dan Vercel Environment Variables:
   ```env
   AUTH_GOOGLE_ID=xxxx.apps.googleusercontent.com
   AUTH_GOOGLE_SECRET=GOCSPX-xxxx
   ```

---

## 3. Mengangkat User Pertama Menjadi `admin`

Setiap user yang login lewat Google atau daftar email otomatis mendapat role **`anggota`**.

Untuk menjadikan akun pengurus pertama sebagai **`admin`**, login/daftar sekali di aplikasi, lalu jalankan 1 baris SQL di **Neon SQL Editor**:

```sql
update public.users
set role = 'admin'
where email = 'email_pengurus@gmail.com';
```

Setelah refresh halaman, tab **Admin Desa** muncul di navbar dan Admin bisa menambah spot, agenda, polling, info desa, lapak jajan, serta mengatur role anggota lain langsung dari UI.

---

## 4. Deploy ke Vercel

1. Push repositori ke GitHub / GitLab / Bitbucket.
2. Buka [Vercel Dashboard](https://vercel.com/) -> **Add New Project** -> pilih repo proyek ini.
3. Isi **Environment Variables** di Vercel:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `AUTH_TRUST_HOST` = `true`
   - `AUTH_GOOGLE_ID`
   - `AUTH_GOOGLE_SECRET`
   - `NEXT_PUBLIC_SITE_URL` = `https://NAMA-PROJECT-KAMU.vercel.app`
4. Klik **Deploy**. Setelah online, cek `/api/health` untuk memastikan `databaseConnected: true` dan `googleOAuthConfigured: true`.
