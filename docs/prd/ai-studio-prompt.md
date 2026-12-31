# Prompt Google AI Studio — UI Grad School PM & Research Hub (v2)

Salin prompt berikut ke Google AI Studio untuk membuat prototipe UI. Prototipe hanya frontend; integrasi backend mengikuti `tech-spec.md`.

```text
Buat prototipe UI web app React + TypeScript + Tailwind CSS bernama "Grad School PM — Raditya" dalam Bahasa Indonesia. Ini aplikasi project management dan pelacak studi S2/S3 berbeasiswa penuh untuk mulai studi pertengahan 2027 sampai 2028. Target utama KAUST, lalu Timur Tengah (Qatar, UAE), Australia, dan Eropa.

Desain:
- Tampilan SaaS modern, palet slate/indigo, kartu rapi, badge warna: Reach ungu, Target biru, Safe hijau, estimasi kuning, pending review oranye.
- Sidebar kiri di desktop, drawer/bottom nav di mobile.
- Zona waktu tampilan WIB.

Halaman:
1. Login (Owner dan Viewer).
2. Ringkasan: countdown deadline terdekat, progres tugas, progres dokumen, progres IELTS per band, jumlah item menunggu review, kartu peringatan (IPK belum diverifikasi, IELTS belum ada, risiko OSHC kehamilan).
3. Program: tabel/kartu dengan filter negara, bidang, jenjang, windowTag (LATE_FALL_2027, SPRING_2028, FALL_2028), tier shortlist, dan prioritas pendanaan (1–6); sediakan pengurutan dan filter prioritas pendanaan serta toggle sembunyikan fallback LPDP; sembunyikan DEPRIORITIZED_EARLY_2027 secara default. Detail program menampilkan syarat, beasiswa, keluarga, sumber, verified_at, confidence.
4. Perbandingan 2–4 program berdampingan.
5. Beasiswa: kartu dan tabel yang diurutkan berdasarkan prioritas pendanaan: KAUST Fellowship, MBZUAI, QU, Australia Awards 2028, SI, EMJM, lalu beasiswa parsial; BPI dan LPDP Tahap 1 & 2 paling akhir dengan badge cadangan.
6. Kalender bulanan + agenda, dengan label estimasi.
7. Goals & Milestone: daftar goal dengan progress bar milestone.
8. Kanban Tugas: kolom Backlog, To Do, In Progress, Blocked, Review, Done; drag-and-drop.
9. Timeline/Gantt: bar tugas, dependensi, milestone, garis deadline.
10. Pipeline Aplikasi: Kanban tahap Researching, Shortlisted, Preparing, Ready to Submit, Submitted, Interview, Offer, Rejected, Accepted.
11. Dokumen: checklist dengan status Not Started, In Progress, Draft Ready, Submitted, Verified.
12. Persiapan Belajar: modul IELTS Academic (target 7.0, min 6.5 per band), TOEFL iBT, GRE General (tandai program yang mewajibkan), SOP, Research Proposal, LoR, Supervisor Outreach, LPDP (modul cadangan). Tiap modul punya checklist, log sesi belajar (tanggal, durasi, fokus), dan skor tryout dengan grafik tren per bagian.
13. Supervisor: tabel outreach dengan status.
14. Budget & Keluarga: anggaran dan matriks keluarga per negara.
15. Research Jobs: buat permintaan riset, lihat status (QUEUED, IN_PROGRESS, IN_REVIEW, COMPLETED, FAILED).
16. Review Queue: daftar usulan data dari worker dengan diff lama vs baru, tombol Setujui, Tolak, Edit & Setujui, tampilkan source URL dan confidence.
17. Audit Log: tabel aksi.
18. Pengaturan: akun viewer, worker client, ekspor.

Data mock:
- KAUST MS CS Fall 2027 Round 3, 21 Mar 2027, Reach.
- TU Delft MSc Management of Technology Fall 2028, Justus & Louise van Effen, estimasi 1 Des 2027, Reach.
- UNSW Master of IT 2028, Australia Awards, 28 Apr 2027, Target.
- DTU Autumn 2028, tuition fee waiver parsial, estimasi 15 Jan 2028, Target.
- MBZUAI MSc ML Fall 2028, estimasi 15 Des 2027, Reach.
- ANU Master of Computing 2028, Australia Awards, 28 Apr 2027, Target.
- KAUST MS CS Fall 2028, estimasi 3 Jan 2028, Reach.
- Australia Awards intake 2028, tutup 28 Apr 2027.
- LPDP 2027 Tahap 1, 6 Jan–1 Feb 2027 (cadangan, prioritas terakhir).

Tangani loading skeleton, empty state dengan tombol reset filter, dan error state. Sediakan toggle peran Owner/Viewer yang menyembunyikan tombol ubah untuk Viewer.
```
