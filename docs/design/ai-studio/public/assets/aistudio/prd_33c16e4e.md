# PRD v2 — Grad School Project Management & Research Hub

**Pemilik:** Raditya Fijar Pradana  
**Versi:** 2.0 (31 Desember 2026, WIB)  
**Stack:** Next.js (App Router, TypeScript) + PostgreSQL + Prisma — **tanpa Google Sheets / clasp**  
**Jendela target mulai studi:** pertengahan 2027 sampai 2028 (late Fall 2027, Spring 2028, Fall 2028)

---

## 1. Latar Belakang & Perubahan Arah
Versi 1 memakai Google Sheets + Apps Script dan menargetkan deadline awal 2027. Raditya mengubah arah:
1. Aplikasi full-stack Next.js + PostgreSQL.
2. Target mulai studi pertengahan 2027–2028; deadline Januari–Februari 2027 diturunkan prioritasnya, kecuali yang menjadi prasyarat untuk intake berikutnya (LPDP, Australia Awards intake 2028, jadwal tes).
3. Aplikasi juga menjadi **project management**: goals, milestone, tugas (Kanban + Gantt), pipeline aplikasi per program, checklist dokumen, dan modul persiapan belajar (IELTS, TOEFL, GRE, SOP, proposal riset, LoR, outreach supervisor, esai/wawancara LPDP).
4. **Webhook / ingest API** agar worker AI eksternal (bot) dapat mengirim hasil riset ke web yang sudah dideploy, dengan antrean review sebelum data tayang.

## 2. Tujuan Produk
- Satu tempat untuk merencanakan, mengeksekusi, dan memantau aplikasi S2/S3 berbeasiswa penuh.
- Menjaga setiap fakta riset dapat ditelusuri (URL sumber, tanggal verifikasi, tingkat keyakinan).
- Mengelola persiapan tes dan dokumen dengan checklist, log sesi belajar, dan skor tryout.
- Menerima pembaruan riset dari worker AI secara aman dan terkontrol.

### Ukuran keberhasilan
- 100% deadline aktif memiliki sumber dan tanggal verifikasi.
- Tidak ada data hasil worker yang tayang tanpa persetujuan.
- Progres persiapan IELTS terlihat per band (target 7.0, minimal 6.5 tiap band).
- Semua tugas yang terkait deadline muncul di Kanban dan Gantt.

## 3. Persona
- **Raditya (Owner):** software engineer, founder SystemLabs, lulusan S1 Manajemen Rekayasa ITB (2021), bekerja remote, istri hamil (perkiraan lahir pertengahan–akhir 2027). Mengelola semua data dan menyetujui hasil riset.
- **Istri / keluarga (Viewer, opsional):** melihat ringkasan, kalender, progres, dan aspek keluarga (housing, asuransi, visa dependen) tanpa hak ubah.
- **Worker AI (mesin):** bot riset yang mengambil research job dan mengirim hasil melalui API ingest.

## 4. Fitur

### 4.1 Dashboard Ringkasan
- Hitung mundur deadline terdekat dalam jendela target (WIB), progres tugas, progres dokumen, progres persiapan tes, dan jumlah item menunggu review.
- Kartu peringatan: IPK ITB belum terverifikasi, skor IELTS belum ada, risiko OSHC Australia untuk kehamilan.

### 4.2 Riset Program & Beasiswa
- Daftar program dengan filter negara/kawasan, bidang, jenjang, `windowTag`, tier shortlist, dan status review.
- Detail program: syarat, beasiswa, stipend, dukungan keluarga, aturan kerja remote, sumber, riwayat perubahan.
- Perbandingan berdampingan 2–4 program.
- Tracker beasiswa (LPDP Tahap 1 & 2, Australia Awards 2028, KAUST, MBZUAI, QU, SI, EMJM, dll).
- Kalender deadline dengan penanda "estimasi berdasarkan siklus sebelumnya".

### 4.3 Project Management
- **Goals** (mis. "Diterima KAUST dengan fellowship") → **Milestones** (mis. "IELTS 7.0 tercapai", "SOP final") → **Tasks**.
- **Kanban:** kolom Backlog, To Do, In Progress, Blocked, Review, Done; drag-and-drop; filter per milestone/aplikasi/modul.
- **Timeline/Gantt:** bar tugas berdasarkan startDate–dueDate, dependensi, garis milestone dan deadline.
- Tugas dapat ditautkan ke aplikasi, modul persiapan, atau deadline.

### 4.4 Pipeline Aplikasi per Program
- Tahap: Researching → Shortlisted → Preparing → Ready to Submit → Submitted → Interview → Offer / Waitlisted / Rejected → Accepted / Declined / Withdrawn.
- Tampilan Kanban per tahap + tabel; riwayat perpindahan tahap.
- Checklist persyaratan per aplikasi.

### 4.5 Checklist Dokumen
- SOP, CV, LoR, transkrip & legalisasi, ijazah, paspor, research proposal, esai LPDP, dokumen keluarga.
- Status: Not Started, In Progress, Draft Ready, Submitted, Verified; tautan file.

### 4.6 Modul Persiapan Belajar
- Modul: IELTS Academic, TOEFL iBT, GRE General, SOP, Research Proposal, LoR, Supervisor Outreach, LPDP (esai & wawancara).
- Checklist detail per modul (lihat `prep-checklists.md`), rencana mingguan, progres checklist.
- **Log sesi belajar:** tanggal, durasi, fokus, catatan; total jam per minggu.
- **Skor tryout:** skor keseluruhan dan per bagian; grafik tren vs target.
- Penanda program mana yang mewajibkan GRE.

### 4.7 Supervisor Tracker
- Daftar calon pembimbing, status outreach, tanggal kontak terakhir, aksi berikutnya.

### 4.8 Budget & Keluarga
- Anggaran pra-keberangkatan; matriks keluarga per negara (visa dependen, housing, asuransi persalinan, aturan kerja).

### 4.9 Research Jobs & Review Queue
- Owner membuat research job (mis. "Verifikasi deadline KAUST Fall 2028").
- Worker mengambil job (polling) atau menerima webhook keluar, lalu mengirim hasil.
- Hasil masuk sebagai **pending review**; Owner melihat diff (data lama vs usulan), lalu Approve / Reject / Edit & Approve.
- Audit log semua aksi ingest, review, dan perubahan data.

### 4.10 Pengaturan
- Profil, akun viewer, kelola worker client (buat/rotasi kunci), URL callback worker, ekspor data (JSON/CSV).

## 5. Halaman
| # | Halaman | Rute | Akses |
| --- | --- | --- | --- |
| 1 | Login | /login | publik |
| 2 | Ringkasan | / | Owner, Viewer |
| 3 | Program | /programs, /programs/[id] | Owner, Viewer |
| 4 | Perbandingan | /compare | Owner, Viewer |
| 5 | Beasiswa | /scholarships | Owner, Viewer |
| 6 | Kalender | /calendar | Owner, Viewer |
| 7 | Goals & Milestone | /goals | Owner (Viewer baca) |
| 8 | Kanban Tugas | /tasks/board | Owner |
| 9 | Timeline / Gantt | /tasks/timeline | Owner, Viewer |
| 10 | Pipeline Aplikasi | /applications | Owner |
| 11 | Dokumen | /documents | Owner |
| 12 | Persiapan Belajar | /prep, /prep/[moduleId] | Owner |
| 13 | Supervisor | /supervisors | Owner |
| 14 | Budget & Keluarga | /family | Owner, Viewer |
| 15 | Research Jobs | /research-jobs | Owner |
| 16 | Review Queue | /review | Owner |
| 17 | Audit Log | /audit | Owner |
| 18 | Pengaturan | /settings | Owner |

## 6. Alur Pengguna
1. **Perencanaan mingguan:** buka Ringkasan → cek deadline & tugas minggu ini → atur Kanban.
2. **Persiapan IELTS:** buka modul IELTS → centang checklist → catat sesi belajar → masukkan skor tryout → lihat tren per band.
3. **Aplikasi program:** dari detail program → "Buat aplikasi" → pipeline Preparing → lengkapi persyaratan → Submitted → catat hasil.
4. **Minta riset:** buat research job → worker memproses → hasil muncul di Review Queue → bandingkan diff → setujui → data tayang dan tercatat di audit log.
5. **Viewer keluarga:** login sebagai Viewer → lihat ringkasan, kalender, keluarga.

## 7. Kriteria Penerimaan (ringkas)
- Login email + kata sandi; Viewer tidak dapat mengubah data (UI dan server menolak).
- Filter program berdasarkan `windowTag` berfungsi; item `DEPRIORITIZED_EARLY_2027` tersembunyi secara default tetapi bisa ditampilkan.
- Kanban memindahkan tugas antar kolom dan menyimpan status; Gantt menampilkan tugas bertanggal dan dependensi.
- Pipeline mencatat riwayat tahap.
- Modul persiapan menyimpan checklist, sesi belajar, dan skor tryout; grafik menampilkan skor per band.
- Endpoint ingest menolak request tanpa tanda tangan valid, timestamp kedaluwarsa (>5 menit), atau nonce berulang.
- Ingest ulang dengan `Idempotency-Key` sama tidak membuat duplikat.
- Data ingest tidak muncul di halaman publik/live sebelum disetujui.
- Setiap fakta riset menampilkan source URL, verified_at, dan confidence.

## 8. Non-Fungsional
- Responsif mobile; Bahasa Indonesia untuk UI.
- Zona waktu tampilan Asia/Jakarta; simpan timestamp dalam UTC.
- Keamanan: hash kata sandi (argon2id/bcrypt), cookie sesi HttpOnly + Secure + SameSite=Lax, rate limit endpoint ingest, validasi input (Zod).
- Backup database harian.
- Aksesibilitas kontras WCAG AA.

## 9. Roadmap MVP Bertahap
| Fase | Lingkup | Hasil |
| --- | --- | --- |
| MVP 1 | Auth (Owner + Viewer), skema DB, seed data v2, Program/Beasiswa/Kalender/Detail | Tracker riset live |
| MVP 2 | Goals, Tasks, Kanban, Gantt, Pipeline aplikasi, Dokumen | Project management inti |
| MVP 3 | Modul persiapan, checklist, log sesi, skor tryout | Learning prep |
| MVP 4 | Worker client, research jobs, ingest HMAC, review queue, audit log | Integrasi worker AI |
| Lanjutan | Pengingat email/Telegram, ekspor kalender .ics, lampiran file | Otomasi |
