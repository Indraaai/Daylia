# 🎯 DAILYA

Aplikasi web **Goal & Habit Execution Tracker** berbasis **SvelteKit (Svelte 5 Runes)**, **Drizzle ORM**, **PostgreSQL**, dan **Better Auth** dengan arsitektur **Clean / Layered Architecture** yang terstruktur dan mudah dikembangkan.

---

## 🧩 Masalah (Problem)

Banyak orang memiliki target besar (karier, kesehatan, finansial, maupun belajar skill baru), tetapi sering gagal di tengah jalan karena:

- **Terlalu abstrak**: Target ditulis sebagai keinginan umum tanpa langkah konkret yang bisa langsung dikerjakan.
- **Kehilangan arah & konsistensi**: Tidak ada pemecahan milestone yang jelas dan progres harian sulit dipantau.
- **Evaluasi yang tercecer**: Hambatan dan pembelajaran harian tidak terdokumentasi, sehingga sulit melakukan refleksi.

## 💡 Ide (Idea)

Membangun satu ruang kerja pribadi yang **sederhana namun terstruktur** untuk mengubah target besar menjadi **Milestone**, **Langkah Harian (Steps)**, **Jurnal Progres**, dan **Pengingat**—dengan antarmuka yang cepat, bersih, dan _mobile-friendly_.

## ✅ Solusi (Solution)

**DAILYA** menggabungkan perencanaan terstruktur dan pelacakan eksekusi dalam satu aplikasi:

- Memecah setiap **Goal** menjadi **Milestone** dan **Step** (checklist) dengan kalkulasi progres otomatis.
- Menyediakan tampilan **Grid** dan **Kanban Board** di Dashboard untuk memantau status target (_Aktif_, _Selesai_, _Diarsipkan_).
- Menyediakan **Jurnal Progres** (_catatan, hambatan, langkah berikutnya_) dan **Pengaturan Pengingat** di setiap target.
- Dibangun dengan **Layered Architecture** (`Domain` → `Application` → `Infrastructure` → `Routes`) yang dijaga oleh aturan ESLint.

---

## ✨ Fitur Utama

- **Autentikasi Lengkap**: Register, Login, Logout, dan Google OAuth menggunakan **Better Auth** + session cookie.
- **Dashboard Interaktif**: Ringkasan statistik (_Target Aktif_, _Tenggat Terdekat_, _Diarsipkan_), switch tampilan **Grid** & **Kanban Board**, serta modal tambah target.
- **Manajemen Milestone & Step**: Pecah target menjadi milestone dengan tenggat waktu, lengkap dengan checklist langkah dan progress bar otomatis.
- **Jurnal Progres (`goal_log`)**: Catat perkembangan, hambatan, dan rencana aksi berikutnya untuk setiap target.
- **Pengingat (`reminder`)**: Simpan jadwal pengingat per target beserta status aktif/nonaktif.
- **Responsive Mobile-First UI**: Dibangun dengan **Tailwind CSS v4** dan **shadcn-svelte** (`Dialog`, `Card`, `Badge`, `Alert`, `Button`).

---

## 📚 Daftar Isi Dokumentasi

| Dokumen                                                        | Deskripsi                                                                                                    |   Status   |
| :------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------- | :--------: |
| [01. PRD & Project Overview](docs/01-prd-and-overview.md)      | Latar belakang produk, target pengguna, ruang lingkup fitur, dan status implementasi saat ini.               | ✅ Lengkap |
| [02. System Architecture & Standards](docs/02-architecture.md) | Pola _Clean/Layered Architecture_, struktur folder, aturan import (`#lib/*`), dan boundary ESLint.           | ✅ Lengkap |
| [03. Database Schema Design](docs/03-database-schema.md)       | Desain ERD dan skema PostgreSQL + Drizzle ORM (`goal`, `milestone`, `step`, `goal_log`, `reminder`, `auth`). | ✅ Lengkap |
| [04. Tech Stack & Tooling](docs/04-tech-stack.md)              | Rincian teknologi frontend, backend, database, validasi, dan tooling yang digunakan.                         | ✅ Lengkap |
| [05. Panduan Deploy VPS](docs/05-deploy-vps.md)                | Panduan deploy otomatis ke VPS dengan build di GitHub Actions, Nginx, SSL, dan PM2.                          | ✅ Lengkap |

---

## 🚀 Menjalankan Project Secara Lokal

### 1. Prasyarat

- **Bun** (atau Node.js 20+)
- **PostgreSQL** aktif

### 2. Instalasi & Konfigurasi

```bash
git clone https://github.com/Indraaai/Daylia.git
cd Daylia
bun install
```

Salin/sesuaikan file `.env`:

```env
DATABASE_URL="postgres://user:password@localhost:5432/goals"
ORIGIN="http://localhost:5173"
BETTER_AUTH_SECRET="ganti-dengan-secret-32-karakter"
```

### 3. Push Schema Database & Jalankan Server

```bash
bun run db:push
bun run dev
```

### 4. Verifikasi Kode

```bash
bun run check   # Svelte & TypeScript typecheck
bun run lint    # Prettier + ESLint
bun run test    # Unit tests (Vitest)
```
