# PRD v2 — Grad School Project Management & Research Hub

**Pemilik:** Raditya Fijar Pradana  
**Versi:** 2.1 (31 Desember 2026, WIB)  
**Stack:** Next.js (App Router, TypeScript) + PostgreSQL + Prisma  
**Jendela target mulai studi:** pertengahan 2027 sampai 2028 (late Fall 2027, Spring 2028, Fall 2028)

---

## 1. Latar Belakang & Perubahan Arah

**Requirement ID: BG-001**

Versi 1 memakai Google Sheets + Apps Script dan menargetkan deadline awal 2027. Raditya mengubah arah:

1. Aplikasi full-stack Next.js + PostgreSQL.
2. Target mulai studi pertengahan 2027–2028; deadline Januari–Februari 2027 diturunkan prioritasnya, kecuali yang menjadi prasyarat untuk intake berikutnya (Australia Awards intake 2028, jadwal tes).
3. Aplikasi juga menjadi **project management**: goals, milestone, tugas (Kanban + Gantt), pipeline aplikasi per program, checklist dokumen, dan modul persiapan belajar (IELTS, TOEFL, GRE, SOP, proposal riset, LoR, outreach supervisor, esai/wawancara LPDP).
4. **Webhook / ingest API** agar worker AI eksternal (bot) dapat mengirim hasil riset ke web yang sudah dideploy, dengan antrean review sebelum data tayang.
5. **LPDP menjadi opsi pendanaan prioritas terakhir.** Fellowship institusi dan beasiswa pemerintah negara tujuan/konsorsium didahulukan; BPI berada tepat di atas LPDP.

---

## 2. Tujuan Produk

**Requirement ID: OBJ-001**

- Satu tempat untuk merencanakan, mengeksekusi, dan memantau aplikasi S2/S3 berbeasiswa penuh.
- Menjaga setiap fakta riset dapat ditelusuri (URL sumber, tanggal verifikasi, tingkat keyakinan).
- Mengelola persiapan tes dan dokumen dengan checklist, log sesi belajar, dan skor tryout.
- Menerima pembaruan riset dari worker AI secara aman dan terkontrol.

### Ukuran Keberhasilan (OBJ-002)

| ID | Metric | Target |
|----|--------|--------|
| M-001 | Deadline aktif memiliki sumber dan tanggal verifikasi | 100% |
| M-002 | Data worker tidak tayang tanpa persetujuan | 0 auto-publish |
| M-003 | Progres IELTS terlihat per band | Target 7.0, min 6.5/band |
| M-004 | Tugas terkait deadline muncul di Kanban/Gantt | 100% linked |

---

## 3. Persona

**Requirement ID: PER-001**

| ID | Persona | Deskripsi | Hak Akses |
|----|---------|-----------|-----------|
| PER-001a | **Raditya (Owner)** | Software engineer, founder SystemLabs, lulusan S1 Manajemen Rekayasa ITB (2021), bekerja remote, istri hamil (perkiraan lahir pertengahan–akhir 2027). Mengelola semua data dan menyetujui hasil riset. | Full CRUD, approve reviews |
| PER-001b | **Istri/Keluarga (Viewer)** | Melihat ringkasan, kalender, progres, dan aspek keluarga (housing, asuransi, visa dependen) tanpa hak ubah. | Read-only |
| PER-001c | **Worker AI (mesin)** | Bot riset yang mengambil research job dan mengirim hasil melalui API ingest. | API-only, HMAC auth |

---

## 4. Fitur Fungsional

### 4.1 Dashboard Ringkasan

**Requirement ID: FR-001**
**MVP Phase: MVP 1**

| ID | Fitur | Acceptance Criteria |
|----|-------|---------------------|
| FR-001a | Countdown deadline terdekat | Given deadlines exist in target window, When Owner views dashboard, Then countdown shows nearest deadline in WIB timezone |
| FR-001b | Progres tugas | Given tasks exist, When Owner views dashboard, Then task completion percentage is displayed |
| FR-001c | Progres dokumen | Given documents exist, When Owner views dashboard, Then document completion percentage is displayed |
| FR-001d | Progres persiapan tes | Given prep modules exist, When Owner views dashboard, Then prep progress per module is displayed |
| FR-001e | Jumlah item menunggu review | Given review items with status PENDING_REVIEW exist, When Owner views dashboard, Then count is displayed |
| FR-001f | Kartu peringatan IPK | Given User.verifiedGpa is null, When Owner views dashboard, Then warning card "IPK ITB belum terverifikasi" is shown |
| FR-001g | Kartu peringatan IELTS | Given no MockTest for IELTS exists, When Owner views dashboard, Then warning card "Skor IELTS belum ada" is shown |
| FR-001h | Kartu peringatan OSHC | Given shortlisted programs include Australia AND User.spousePregnant = true, When Owner views dashboard, Then warning card about OSHC maternity risk is shown |

**Out of Scope:**
- Dashboard customization/widget arrangement
- Deadline notifications (future feature)

---

### 4.2 Riset Program & Beasiswa

**Requirement ID: FR-002**
**MVP Phase: MVP 1**

| ID | Fitur | Acceptance Criteria |
|----|-------|---------------------|
| FR-002a | Daftar program dengan filter | Given programs exist, When Owner filters by country/field/level/windowTag/shortlistTier/fundingPriority, Then only matching programs are shown |
| FR-002b | Detail program | Given a program exists, When Owner views detail, Then syarat, beasiswa, stipend, dukungan keluarga, aturan kerja remote, sumber, riwayat perubahan are displayed |
| FR-002c | Perbandingan 2-4 program | Given 2-4 programs are selected, When Owner opens compare view, Then side-by-side comparison is shown |
| FR-002d | Tracker beasiswa prioritas | Given scholarships exist, When Owner views scholarships list, Then scholarships are sorted by fundingPriority ascending (KAUST, MBZUAI, QU first; BPI, LPDP last) |
| FR-002e | Kalender deadline | Given deadlines exist, When Owner views calendar, Then deadlines are shown with "estimasi" label for estimated dates |
| FR-002f | Hide DEPRIORITIZED_EARLY_2027 | Given programs with windowTag = DEPRIORITIZED_EARLY_2027, When Owner views programs without filter, Then these programs are hidden by default |
| FR-002g | Toggle sembunyikan LPDP | Given programs with fundingPriority >= 5, When Owner enables "Sembunyikan fallback LPDP" toggle, Then those programs are hidden |

**Out of Scope:**
- Program recommendations engine
- Automatic deadline scraping

---

### 4.2a Prioritas Pendanaan

**Requirement ID: FR-003**
**MVP Phase: MVP 1**

| Prioritas | Kategori | Penyesuaian Fit Score |
|-----------|----------|----------------------|
| 1 | Fellowship institusi yang mendanai penuh: KAUST, MBZUAI, QU, Khalifa | +2 |
| 2 | Beasiswa pemerintah negara tujuan / konsorsium: Australia Awards, Swedish Institute, Erasmus Mundus, DAAD, RTP | 0 |
| 3 | Beasiswa institusi kompetitif lainnya: TU Delft Justus & Louise van Effen, ETH, EPFL | -4 |
| 4 | Beasiswa parsial / hanya biaya kuliah: HBKU MS, DTU waiver, KTH Scholarship, NL Scholarship, Scientia UNSW | -10 |
| 5 | BPI (cadangan) | -20 |
| 6 | LPDP (prioritas terakhir) | -25 |

| ID | Acceptance Criteria |
|----|---------------------|
| FR-003a | Given program with fundingPriority = 1 and fitScoreBase = 80, When fit score is calculated, Then final score = 82 |
| FR-003b | Given changing fundingPriority from 2 to 3, When score recalculates, Then adjustment changes from 0 to -4 without double-counting |
| FR-003c | Given program without non-LPDP funding path, When displayed, Then tier shows "fallback (LPDP)" and priority = P4 |

---

### 4.3 Project Management

**Requirement ID: FR-004**
**MVP Phase: MVP 2**

| ID | Fitur | Acceptance Criteria |
|----|-------|---------------------|
| FR-004a | Goals dengan milestones | Given goals exist, When Owner views goals, Then each goal shows related milestones with progress |
| FR-004b | Kanban board | Given tasks exist, When Owner views Kanban, Then tasks are shown in columns: Backlog, To Do, In Progress, Blocked, Review, Done |
| FR-004c | Drag-and-drop tasks | Given task in "To Do", When Owner drags to "In Progress", Then task.status updates and position persists |
| FR-004d | Kanban filter | Given tasks linked to various milestones/applications/modules, When Owner applies filter, Then only matching tasks are shown |
| FR-004e | Timeline/Gantt view | Given tasks with startDate and dueDate, When Owner views timeline, Then tasks appear as bars with dependencies shown |
| FR-004f | Task-deadline linking | Given deadline exists, When task is created linked to deadline, Then task appears in both Kanban and Gantt near deadline |

**Out of Scope:**
- Resource allocation
- Time tracking beyond study sessions
- Multiple assignees (single-user app)

---

### 4.4 Pipeline Aplikasi per Program

**Requirement ID: FR-005**
**MVP Phase: MVP 2**

**Tahap Pipeline:**
1. Researching
2. Shortlisted
3. Preparing
4. Ready to Submit
5. Submitted
6. Interview
7. Offer / Waitlisted / Rejected
8. Accepted / Declined / Withdrawn

| ID | Acceptance Criteria |
|----|---------------------|
| FR-005a | Given application exists, When Owner moves from "Preparing" to "Ready to Submit", Then ApplicationStageEvent is created with timestamp and optional note |
| FR-005b | Given application history exists, When Owner views application detail, Then all stage transitions are shown chronologically |
| FR-005c | Given application exists, When Owner views pipeline Kanban, Then application card shows current stage |

---

### 4.5 Checklist Dokumen

**Requirement ID: FR-006**
**MVP Phase: MVP 2**

**Dokumen:** SOP, CV, LoR, transkrip & legalisasi, ijazah, paspor, research proposal, esai LPDP, dokumen keluarga

**Status:** Not Started → In Progress → Draft Ready → Submitted → Verified

| ID | Acceptance Criteria |
|----|---------------------|
| FR-006a | Given document exists, When Owner updates status to "Draft Ready", Then document.status = DRAFT_READY and updatedAt is set |
| FR-006b | Given document with fileUrl, When Owner views document, Then file link is accessible |

---

### 4.6 Modul Persiapan Belajar

**Requirement ID: FR-007**
**MVP Phase: MVP 3**

**Modul:** IELTS Academic, TOEFL iBT, GRE General, SOP, Research Proposal, LoR, Supervisor Outreach, LPDP (modul cadangan)

| ID | Fitur | Acceptance Criteria |
|----|-------|---------------------|
| FR-007a | Checklist per modul | Given prep module exists, When Owner views module, Then checklist items from prep-checklists.md are shown |
| FR-007b | Log sesi belajar | Given study session logged, When Owner views module, Then session appears with date, duration, focus, notes |
| FR-007c | Total jam per minggu | Given study sessions exist, When Owner views module, Then weekly total hours is calculated and displayed |
| FR-007d | Skor tryout | Given mock test recorded, When Owner views module, Then overall score and per-section scores are shown |
| FR-007e | Grafik tren skor | Given multiple mock tests exist, When Owner views module, Then trend chart shows scores over time |
| FR-007f | GRE requirement indicator | Given program has greReq != null, When Owner views program, Then GRE requirement is highlighted |

**Out of Scope:**
- Spaced repetition system
- AI-powered study recommendations
- Integration with test prep platforms

---

### 4.7 Supervisor Tracker

**Requirement ID: FR-008**
**MVP Phase: MVP 3**

| ID | Acceptance Criteria |
|----|---------------------|
| FR-008a | Given supervisors exist, When Owner views list, Then supervisors are shown with outreachStatus, lastContactAt, nextAction |
| FR-008b | Given supervisor with status EMAIL_SENT, When Owner updates to REPLIED_POSITIVE, Then status changes and date is logged |

---

### 4.8 Budget & Keluarga

**Requirement ID: FR-009**
**MVP Phase: MVP 2**

| ID | Acceptance Criteria |
|----|---------------------|
| FR-009a | Given budget items exist, When Owner views budget, Then pre-departure expenses are totaled |
| FR-009b | Given programs exist, When Owner views family matrix, Then visa dependen, housing, asuransi persalinan, aturan kerja per country are shown |

---

### 4.9 Research Jobs & Review Queue

**Requirement ID: FR-010**
**MVP Phase: MVP 4**

| ID | Fitur | Acceptance Criteria |
|----|-------|---------------------|
| FR-010a | Create research job | Given Owner creates job with title, instructions, targetType, targetKey, When saved, Then job has status QUEUED |
| FR-010b | Worker polling | Given job with status QUEUED exists, When Worker calls GET /api/worker/jobs, Then job is returned |
| FR-010c | Worker claim | Given job returned, When Worker calls POST /api/worker/jobs/:id/claim, Then job.status = IN_PROGRESS and leaseUntil is set |
| FR-010d | Ingest results | Given Worker POSTs to /api/worker/ingest with valid HMAC, When payload is valid, Then IngestBatch and ReviewItems are created with status PENDING_REVIEW |
| FR-010e | Review queue display | Given ReviewItems exist, When Owner views /review, Then items show diff (currentData vs proposedData) |
| FR-010f | Approve review | Given pending ReviewItem, When Owner approves, Then live table is updated and AuditLog is created |
| FR-010g | Reject review | Given pending ReviewItem, When Owner rejects with note, Then ReviewItem.status = REJECTED and note is saved |
| FR-010h | Edit & Approve | Given pending ReviewItem, When Owner edits proposedData and approves, Then modified data is written to live table |

---

### 4.10 Pengaturan

**Requirement ID: FR-011**
**MVP Phase: MVP 4**

| ID | Acceptance Criteria |
|----|---------------------|
| FR-011a | Given Owner, When viewing settings, Then profile editing is available |
| FR-011b | Given Owner, When creating Viewer account, Then new User with role VIEWER is created |
| FR-011c | Given Owner, When creating WorkerClient, Then keyId and encrypted hmacSecret are generated |
| FR-011d | Given Owner, When rotating WorkerClient secret, Then old secret is invalidated and new one is generated |
| FR-011e | Given Owner, When exporting data, Then JSON/CSV download is provided |

---

## 5. Halaman & Rute

**Requirement ID: RT-001**

| # | Halaman | Rute | Akses | MVP Phase |
|---|---------|------|-------|-----------|
| 1 | Login | /login | publik | MVP 1 |
| 2 | Ringkasan | / | Owner, Viewer | MVP 1 |
| 3 | Program | /programs, /programs/[id] | Owner, Viewer | MVP 1 |
| 4 | Perbandingan | /compare | Owner, Viewer | MVP 1 |
| 5 | Beasiswa | /scholarships | Owner, Viewer | MVP 1 |
| 6 | Kalender | /calendar | Owner, Viewer | MVP 1 |
| 7 | Goals & Milestone | /goals | Owner (Viewer baca) | MVP 2 |
| 8 | Kanban Tugas | /tasks/board | Owner | MVP 2 |
| 9 | Timeline / Gantt | /tasks/timeline | Owner, Viewer | MVP 2 |
| 10 | Pipeline Aplikasi | /applications | Owner | MVP 2 |
| 11 | Dokumen | /documents | Owner | MVP 2 |
| 12 | Persiapan Belajar | /prep, /prep/[moduleId] | Owner | MVP 3 |
| 13 | Supervisor | /supervisors | Owner | MVP 3 |
| 14 | Budget & Keluarga | /family | Owner, Viewer | MVP 2 |
| 15 | Research Jobs | /research-jobs | Owner | MVP 4 |
| 16 | Review Queue | /review | Owner | MVP 4 |
| 17 | Audit Log | /audit | Owner | MVP 4 |
| 18 | Pengaturan | /settings | Owner | MVP 4 |

---

## 6. Alur Pengguna

**Requirement ID: UF-001**

| ID | Alur | Langkah |
|----|------|---------|
| UF-001a | Perencanaan mingguan | Buka Ringkasan → cek deadline & tugas minggu ini → atur Kanban |
| UF-001b | Persiapan IELTS | Buka modul IELTS → centang checklist → catat sesi belajar → masukkan skor tryout → lihat tren per band |
| UF-001c | Aplikasi program | Dari detail program → "Buat aplikasi" → pipeline Preparing → lengkapi persyaratan → Submitted → catat hasil |
| UF-001d | Minta riset | Buat research job → worker memproses → hasil muncul di Review Queue → bandingkan diff → setujui → data tayang dan tercatat di audit log |
| UF-001e | Viewer keluarga | Login sebagai Viewer → lihat ringkasan, kalender, keluarga |

---

## 7. Non-Fungsional

**Requirement ID: NFR-001**

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| NFR-001a | Responsif mobile | Given mobile viewport (< 768px), When viewing any page, Then layout adapts without horizontal scroll |
| NFR-001b | Bahasa Indonesia UI | Given any page, When viewing, Then all UI text is in Indonesian |
| NFR-001c | Timezone WIB | Given any timestamp display, When showing to user, Then displayed in Asia/Jakarta timezone |
| NFR-001d | Store UTC | Given any timestamp stored, When saving to DB, Then stored as UTC |
| NFR-001e | Hash password | Given user creation/update with password, When saving, Then password is hashed with argon2id or bcrypt |
| NFR-001f | Secure cookies | Given session created, When cookie is set, Then flags HttpOnly, Secure, SameSite=Lax are set |
| NFR-001g | Rate limit ingest | Given ingest endpoint, When request count exceeds INGEST_RATE_LIMIT_PER_MIN, Then 429 is returned |
| NFR-001h | Input validation | Given any API input, When processing, Then Zod validates schema |
| NFR-001i | Daily backup | Given production database, When 24 hours pass, Then backup is created |
| NFR-001j | WCAG AA contrast | Given any UI element, When checking contrast, Then ratio meets WCAG AA |

---

## 8. Keamanan API Ingest

**Requirement ID: SEC-001**
**MVP Phase: MVP 4**

| ID | Requirement | Acceptance Criteria |
|----|-------------|---------------------|
| SEC-001a | HMAC signature required | Given ingest request without valid X-Signature, When processing, Then 401 is returned |
| SEC-001b | Timestamp validation | Given ingest request with timestamp > 5 min old, When processing, Then 401 is returned |
| SEC-001c | Nonce replay prevention | Given ingest request with previously used nonce, When processing, Then 401 is returned |
| SEC-001d | Idempotency enforcement | Given ingest request with same Idempotency-Key and same payload hash, When processing, Then previous response is returned |
| SEC-001e | Idempotency conflict | Given ingest request with same Idempotency-Key but different payload hash, When processing, Then 409 is returned |

---

## 9. Roadmap MVP Bertahap

**Requirement ID: RD-001**

| Fase | Lingkup | Requirements Included |
|------|---------|----------------------|
| MVP 1 | Auth (Owner + Viewer), skema DB, seed data v2, Program/Beasiswa/Kalender/Detail | FR-001, FR-002, FR-003 |
| MVP 2 | Goals, Tasks, Kanban, Gantt, Pipeline aplikasi, Dokumen, Budget/Keluarga | FR-004, FR-005, FR-006, FR-009 |
| MVP 3 | Modul persiapan, checklist, log sesi, skor tryout, Supervisor tracker | FR-007, FR-008 |
| MVP 4 | Worker client, research jobs, ingest HMAC, review queue, audit log, Settings | FR-010, FR-011, SEC-001 |
| Lanjutan | Pengingat email/Telegram, ekspor kalender .ics, lampiran file | Post-MVP |

---

## 10. Open Questions

**Requirement ID: OQ-001**

| ID | Question | Status | Impact |
|----|----------|--------|--------|
| OQ-001a | IPK S1 ITB yang terverifikasi — berapa nilainya? | OPEN | Affects program eligibility display |
| OQ-001b | Tanggal pasti kelahiran bayi untuk perencanaan keberangkatan | OPEN | Affects timeline constraints |
| OQ-001c | Budget maksimum untuk biaya pra-keberangkatan | OPEN | Affects budget module |
| OQ-001d | Preferensi hosting final (Railway vs Vercel+Neon vs VPS) | OPEN | Affects deployment setup |

---

## Appendix: Requirement ID Reference

### Functional Requirements (FR-xxx)
- FR-001: Dashboard Ringkasan
- FR-002: Riset Program & Beasiswa
- FR-003: Prioritas Pendanaan
- FR-004: Project Management
- FR-005: Pipeline Aplikasi
- FR-006: Checklist Dokumen
- FR-007: Modul Persiapan Belajar
- FR-008: Supervisor Tracker
- FR-009: Budget & Keluarga
- FR-010: Research Jobs & Review Queue
- FR-011: Pengaturan

### Non-Functional Requirements (NFR-xxx)
- NFR-001: Technical Requirements (mobile, i18n, security, etc.)

### Security Requirements (SEC-xxx)
- SEC-001: API Ingest Security

### Routes (RT-xxx)
- RT-001: Page Routes

### User Flows (UF-xxx)
- UF-001: User Journeys

### Open Questions (OQ-xxx)
- OQ-001: Unresolved Questions
