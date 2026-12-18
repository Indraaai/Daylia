# 01. PRD & Project Overview

## 1. Latar Belakang

**DAILYA** dirancang untuk membantu individu mengubah tujuan jangka menengah/panjang menjadi aksi harian yang terukur, sehingga konsistensi lebih mudah dijaga tanpa sistem yang rumit.

## 2. Target Pengguna

- **Pelajar / Mahasiswa**: Melacak target belajar, proyek kuliah, dan kebiasaan harian.
- **Profesional / Developer**: Mengelola target karier, sertifikasi, dan proyek sampingan.
- **Pengguna Umum**: Mengatur target kesehatan, keuangan, maupun rutinitas pribadi.
  i

## 3. Ruang Lingkup Fitur (Scope)

| Modul                | Fitur                                                                  |   Status   |
| :------------------- | :--------------------------------------------------------------------- | :--------: |
| **Auth**             | Register, Login email/password, Google OAuth, Logout                   |  ✅ Live   |
| **Dashboard**        | Statistik ringkas, Create Goal modal, Filter Aktif/Arsip, Kanban Board |  ✅ Live   |
| **Goal Detail**      | Detail target, progress bar otomatis, tab navigasi                     |  ✅ Live   |
| **Milestone & Step** | CRUD Milestone, checklist Step interaktif, kalkulasi progres           |  ✅ Live   |
| **Jurnal Progres**   | Catat progres (`note`, `obstacle`, `nextStep`) & riwayat jurnal        |  ✅ Live   |
| **Pengingat**        | CRUD jadwal pengingat per target (`channel`, `schedule`, toggle aktif) | ✅ UI & DB |
| **Reminder Worker**  | Cron job / pengiriman email otomatis & notifikasi in-app               | 🗓️ Planned |
| **Edit Goal**        | Modal edit detail goal langsung dari dashboard/detail                  | 🗓️ Planned |
