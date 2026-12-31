# Tech Spec v2 — Grad School PM & Research Hub

## 1. Arsitektur
- **Next.js (App Router, TypeScript)**: UI (Server Components) + Route Handlers untuk API internal dan API worker.
- **PostgreSQL** sebagai satu-satunya sumber data.
- **Prisma ORM** untuk skema, migrasi, dan query.
- **Worker AI eksternal** berkomunikasi lewat HTTPS: polling job atau menerima webhook keluar, lalu POST hasil ke ingest.

Alur: Browser → Next.js → Prisma → PostgreSQL. Worker → /api/worker/* (HMAC) → IngestBatch/ReviewItem → Review Queue → tabel live.

## 2. Keputusan Desain

### ORM: Prisma (dipilih) vs Drizzle
- Prisma dipilih karena skema deklaratif mudah dibaca, migrasi bawaan (`prisma migrate`), Prisma Studio untuk inspeksi data, dan relasi kompleks (task dependency, review queue) mudah dimodelkan.
- Drizzle lebih ringan dan dekat ke SQL, cocok untuk edge runtime; tidak diperlukan di sini karena aplikasi berjalan di server Node dan skalanya kecil (1–2 pengguna).
- Catatan versi: validasi skema dilakukan dengan Prisma CLI 6 (`prisma validate` → valid). Prisma 7/8 mengubah konfigurasi; kunci versi mayor di `package.json`.

### Auth: sesi berbasis database (Lucia-style) atau Auth.js Credentials
- Pengguna hanya Owner + Viewer opsional → tidak perlu OAuth.
- Rekomendasi: sesi opaque di tabel `Session` (token acak, hash disimpan), cookie HttpOnly/Secure/SameSite=Lax, kata sandi di-hash argon2id.
- Otorisasi berbasis peran: `OWNER` penuh, `VIEWER` hanya baca. Semua mutasi dicek di server.

### Hosting
| Opsi | Kelebihan | Kekurangan |
| --- | --- | --- |
| Vercel + Neon/Supabase Postgres | Deploy mudah, preview per branch | Fungsi serverless: cron terbatas; koneksi DB perlu pooling |
| Railway / Render (app + Postgres) | Satu tempat untuk app & DB, proses panjang/cron mudah | Biaya bulanan kecil |
| VPS (Docker Compose: Next.js + Postgres) | Kontrol penuh, murah | Perlu kelola server, backup, TLS |
Rekomendasi: **Railway atau Render** untuk kesederhanaan app+DB+cron; alternatif Vercel + Neon jika ingin DX Vercel.

### Autentikasi ingest: HMAC-SHA256 (utama) + Bearer (opsional)
- HMAC menandatangani timestamp + nonce + body sehingga isi tidak bisa diubah dan replay dicegah.
- Bearer token dapat dipakai sebagai lapisan tambahan, tetapi tidak melindungi integritas body.

## 3. Struktur Folder
```
grad-school-pm/
  prisma/
    schema.prisma
    migrations/
    seed.ts
  seed/
    seed-data.json
  src/
    app/
      (auth)/login/page.tsx
      (app)/page.tsx                 # ringkasan
      (app)/programs/...
      (app)/scholarships/...
      (app)/calendar/...
      (app)/goals/...
      (app)/tasks/board/...
      (app)/tasks/timeline/...
      (app)/applications/...
      (app)/documents/...
      (app)/prep/...
      (app)/supervisors/...
      (app)/family/...
      (app)/research-jobs/...
      (app)/review/...
      (app)/audit/...
      (app)/settings/...
      api/
        internal/...                 # mutasi UI (sesi)
        worker/
          jobs/route.ts              # GET polling
          jobs/[id]/claim/route.ts
          jobs/[id]/status/route.ts
          ingest/route.ts
    lib/
      db.ts  auth.ts  rbac.ts  hmac.ts  audit.ts  review.ts  webhook.ts
    components/
  .env.example
```

## 4. Skema Database
Lihat `prisma/schema.prisma` (divalidasi dengan Prisma 6). Ringkasan entitas:
- Auth: User, Session
- Riset: University, Program, Scholarship, ProgramScholarship, Deadline, Requirement, Source, Lab, ResearchArea, Supervisor, Publication, ProgramSupervisor, SupervisorResearchArea, LabResearchArea, ProgramResearchArea, ResearchIdea, OutreachAttempt, Community, Tip
- PM: Goal, Milestone, Task, TaskDependency, ChecklistItem
- Aplikasi: Application, ApplicationStageEvent, Document
- Prep: PrepModule, StudySession, MockTest
- Integrasi: WorkerClient, ResearchJob, WebhookDelivery, IngestBatch, ReviewItem, AuditLog, RequestNonce

Setiap entitas riset memiliki `sourceUrl`, `verifiedAt`, `confidence`, `reviewStatus`.

Program, Scholarship, dan Deadline memiliki `fundingPriority` integer 1–6 (1 = fellowship institusi penuh, 2 = pemerintah negara tujuan/konsorsium, 3 = beasiswa institusi kompetitif lainnya, 4 = parsial, 5 = BPI, 6 = LPDP). Program juga menyimpan `fitScoreBase`, `fundingScoreAdjustment`, `primaryNonLpdpFunding`, dan `fundingSourceUrl`. Filter API: `GET /api/internal/programs?fundingPriority=1,2&sort=fundingPriority` dan parameter serupa untuk scholarships. Jika database sudah dibuat dari skema sebelumnya, jalankan migrasi Prisma baru.

Scholarship dan Deadline boleh tidak terikat satu universitas (`universityId` nullable), misalnya Australia Awards. Program tetap wajib punya University. Supervisor wajib/opsional terhubung ke University dan opsional ke Lab. Setiap entitas riset yang dapat di-ingest menyimpan `externalKey`, `sourceUrl`, `verifiedAt`, `confidence`, dan `reviewStatus`.

### ERD
```mermaid
erDiagram
  User ||--o{ Session : has
  User ||--o{ Task : assigned
  University ||--o{ Program : offers
  University ||--o{ Supervisor : employs
  University ||--o{ Lab : hosts
  University ||--o{ Tip : tagged
  University ||--o{ Scholarship : optional
  University ||--o{ Deadline : optional
  Lab ||--o{ Supervisor : contains
  Lab ||--o{ LabResearchArea : tagged
  Lab ||--o{ ResearchIdea : inspires
  Supervisor ||--o{ Publication : writes
  Supervisor ||--o{ ProgramSupervisor : supervises
  Supervisor ||--o{ SupervisorResearchArea : tagged
  Supervisor ||--o{ ResearchIdea : proposes
  Supervisor ||--o{ OutreachAttempt : contacted
  Program ||--o{ ProgramSupervisor : supervised_by
  Program ||--o{ ProgramResearchArea : tagged
  Program ||--o{ Tip : tagged
  ResearchArea ||--o{ SupervisorResearchArea : labels
  ResearchArea ||--o{ LabResearchArea : labels
  ResearchArea ||--o{ ProgramResearchArea : labels
  Community ||--o{ Tip : publishes
  Scholarship ||--o{ Tip : tagged
  Application ||--o{ OutreachAttempt : related
  Program ||--o{ Requirement : requires
  Program ||--o{ Deadline : has
  Program ||--o{ Application : tracked_by
  Program ||--o{ ProgramScholarship : funded_by
  Scholarship ||--o{ ProgramScholarship : funds
  Scholarship ||--o{ Deadline : has
  Goal ||--o{ Milestone : contains
  Milestone ||--o{ Task : contains
  Task ||--o{ Task : subtasks
  Task ||--o{ TaskDependency : depends
  Task ||--o{ ChecklistItem : has
  Application ||--o{ ApplicationStageEvent : history
  Application ||--o{ Document : includes
  Application ||--o{ Task : has
  PrepModule ||--o{ ChecklistItem : has
  PrepModule ||--o{ StudySession : logs
  PrepModule ||--o{ MockTest : scores
  PrepModule ||--o{ Task : has
  Deadline ||--o{ Task : drives
  WorkerClient ||--o{ ResearchJob : handles
  WorkerClient ||--o{ IngestBatch : sends
  ResearchJob ||--o{ IngestBatch : produces
  ResearchJob ||--o{ WebhookDelivery : notifies
  IngestBatch ||--o{ ReviewItem : contains
```

## 5. API Internal (UI)
Mutasi lewat Server Actions atau Route Handlers di bawah `/api/internal/*`, dilindungi sesi dan peran OWNER. Contoh: `POST /api/internal/tasks`, `PATCH /api/internal/tasks/:id`, `POST /api/internal/applications/:id/stage`, `POST /api/internal/prep/:id/sessions`, `POST /api/internal/prep/:id/mock-tests`, `POST /api/internal/research-jobs`, `POST /api/internal/review/:id/approve`.

## 6. API Worker

### 6.1 Header wajib
| Header | Isi |
| --- | --- |
| `X-Worker-Key-Id` | ID kunci worker |
| `X-Timestamp` | Unix epoch detik |
| `X-Nonce` | string acak unik per request |
| `X-Signature` | `v1=` + hex HMAC-SHA256 |
| `Idempotency-Key` | wajib untuk POST ingest |
| `Authorization` | opsional `Bearer <token>` |

String yang ditandatangani:
```
v1\n<METHOD>\n<PATH>\n<TIMESTAMP>\n<NONCE>\n<sha256_hex(rawBody)>
```

Verifikasi server:
1. Cari WorkerClient berdasarkan key id; tolak jika tidak aktif.
2. Tolak jika |now − timestamp| > 300 detik.
3. Tolak jika (keyId, nonce) sudah ada di RequestNonce (replay); simpan nonce baru.
4. Hitung ulang HMAC dengan secret yang didekripsi; bandingkan dengan `crypto.timingSafeEqual`.
5. Untuk ingest, jika Idempotency-Key sudah ada: kembalikan respons batch sebelumnya jika payload hash sama; 409 jika berbeda.

Contoh verifikasi (Node):
```ts
import crypto from "node:crypto";

export function sign(secret: string, method: string, path: string, ts: string, nonce: string, rawBody: string) {
  const bodyHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  const base = ["v1", method.toUpperCase(), path, ts, nonce, bodyHash].join("\n");
  return "v1=" + crypto.createHmac("sha256", secret).update(base).digest("hex");
}

export function verify(secret: string, expected: string, given: string) {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
```

### 6.2 Polling job
`GET /api/worker/jobs?status=queued&limit=5`
```json
{
  "jobs": [
    {
      "id": "job_123",
      "title": "Verifikasi deadline KAUST Fall 2028",
      "instructions": "Cek halaman resmi admission timeline KAUST untuk siklus Fall 2028 dan laporkan ronde serta tanggal.",
      "targetType": "program",
      "targetKey": "PRG-038",
      "priority": "P1",
      "createdAt": "2027-06-01T02:00:00Z"
    }
  ]
}
```

`POST /api/worker/jobs/:id/claim` → memberi lease (mis. 2 jam).
```json
{ "leaseMinutes": 120 }
```
Respons:
```json
{ "id": "job_123", "status": "IN_PROGRESS", "leaseUntil": "2027-06-01T04:05:00Z" }
```

`POST /api/worker/jobs/:id/status`
```json
{ "status": "FAILED", "errorMessage": "Halaman resmi tidak dapat diakses" }
```

### 6.3 Webhook keluar (opsional)
Jika `callbackUrl` worker diisi, saat job dibuat web mengirim POST ke worker dengan header tanda tangan yang sama.
```json
{
  "event": "research_job.created",
  "job": { "id": "job_123", "title": "Verifikasi deadline KAUST Fall 2028", "targetKey": "PRG-038" },
  "sentAt": "2027-06-01T02:00:00Z"
}
```
Retry dengan backoff (1m, 5m, 30m, 2h, maks 5 kali); dicatat di WebhookDelivery. Jika gagal, worker tetap bisa polling.

### 6.4 Ingest hasil
`POST /api/worker/ingest`
```json
{
  "jobId": "job_123",
  "summary": "Timeline Fall 2028 belum dipublikasikan; dicatat estimasi dari siklus Fall 2027.",
  "items": [
    {
      "entity": "program",
      "operation": "upsert",
      "externalKey": "PRG-038",
      "data": {
        "deadline": "2028-01-03",
        "deadlineBasis": "Estimasi berdasarkan siklus sebelumnya: Fall 2027 Round 2 tutup 3 Jan 2027"
      },
      "sourceUrl": "https://admissions.kaust.edu.sa/how-to-apply/admission-timelines",
      "verifiedAt": "2027-06-01",
      "confidence": "ESTIMATED_PREVIOUS_CYCLE"
    },
    {
      "entity": "deadline",
      "operation": "upsert",
      "externalKey": "DL-041",
      "data": { "date": "2028-01-03", "title": "KAUST Fall 2028 Round 2 (estimasi)", "relatedKey": "PRG-038" },
      "sourceUrl": "https://admissions.kaust.edu.sa/how-to-apply/admission-timelines",
      "verifiedAt": "2027-06-01",
      "confidence": "ESTIMATED_PREVIOUS_CYCLE"
    },
    {
      "entity": "source",
      "operation": "upsert",
      "externalKey": "SRC-KAUST-TIMELINE",
      "data": { "url": "https://admissions.kaust.edu.sa/how-to-apply/admission-timelines", "isOfficial": true },
      "sourceUrl": "https://admissions.kaust.edu.sa/how-to-apply/admission-timelines",
      "verifiedAt": "2027-06-01",
      "confidence": "HIGH_OFFICIAL"
    }
  ]
}
```
Entitas yang didukung: `university`, `program`, `scholarship`, `deadline`, `requirement`, `source`, `supervisor`, `lab`, `publication`, `research_area`, `research_idea`, `outreach_attempt`, `community`, `tip`. Kunci upsert idempoten: `externalKey` per entitas (mis. PRG-001, SCH-AAS, DL-035, SUP-001, LAB-001, TIP-001). Relasi many-to-many (`program_supervisor`, `supervisor_research_area`, `lab_research_area`, `program_research_area`) dikirim di `data` entitas induk atau sebagai daftar kunci terkait, lalu ditulis saat review disetujui.

Contoh item supervisor:
```json
{
  "entity": "supervisor",
  "operation": "upsert",
  "externalKey": "SUP-001",
  "data": {
    "name": "Sample Supervisor",
    "universityKey": "UNI-KAUST",
    "labKey": "LAB-001",
    "acceptingStudents": "UNKNOWN",
    "rankingScore": 80,
    "programKeys": ["PRG-KAUST-MS-CS"],
    "researchAreaKeys": ["AREA-ML"]
  },
  "sourceUrl": "https://example.edu/faculty/sample",
  "verifiedAt": "2027-06-01",
  "confidence": "UNVERIFIED"
}
```

Respons 202:
```json
{
  "batchId": "batch_789",
  "status": "PENDING_REVIEW",
  "items": [
    { "reviewItemId": "rv_1", "entity": "program", "externalKey": "PRG-038", "changeType": "update" },
    { "reviewItemId": "rv_2", "entity": "deadline", "externalKey": "DL-041", "changeType": "update" }
  ]
}
```
Error: 401 tanda tangan tidak valid, 409 konflik idempotency, 422 validasi (mis. sourceUrl kosong), 429 rate limit.

Aturan:
- Setiap item wajib punya `sourceUrl` dan `verifiedAt`.
- Item disimpan sebagai ReviewItem `PENDING_REVIEW` dengan snapshot data live untuk diff; tabel live tidak berubah.
- Jika ada usulan pending baru untuk externalKey yang sama, usulan lama ditandai SUPERSEDED.

### 6.5 Review
- Owner membuka /review, melihat diff per field, lalu Approve (tulis ke tabel live dalam transaksi), Edit & Approve, atau Reject dengan catatan.
- Setiap keputusan menulis AuditLog (before/after, aktor, sumber).
- Jika semua item job sudah direview, job menjadi COMPLETED.

## 7. Siklus Hidup Research Job
```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> QUEUED: publish
  QUEUED --> DISPATCHED: webhook terkirim
  QUEUED --> IN_PROGRESS: worker claim (polling)
  DISPATCHED --> IN_PROGRESS: worker claim
  IN_PROGRESS --> RESULTS_RECEIVED: ingest diterima
  IN_PROGRESS --> FAILED: worker lapor gagal / lease habis (kembali QUEUED)
  RESULTS_RECEIVED --> IN_REVIEW: item masuk antrean
  IN_REVIEW --> COMPLETED: semua item disetujui/ditolak
  QUEUED --> CANCELLED
  IN_PROGRESS --> CANCELLED
```

## 8. Seed
`prisma/seed.ts` membaca `seed/seed-data.json` dan melakukan upsert berdasarkan `externalKey` untuk universities, programs, scholarships, deadlines, requirements, supervisors. Data seed berstatus APPROVED karena sudah direview manual.

## 9. Environment Variables
| Nama | Keterangan |
| --- | --- |
| `DATABASE_URL` | koneksi PostgreSQL |
| `APP_URL` | URL publik aplikasi |
| `SESSION_SECRET` | rahasia sesi |
| `APP_ENCRYPTION_KEY` | kunci 32 byte untuk enkripsi secret HMAC worker |
| `OWNER_EMAIL`, `OWNER_INITIAL_PASSWORD` | bootstrap akun owner |
| `WORKER_WEBHOOK_TIMEOUT_MS` | timeout webhook keluar |
| `INGEST_RATE_LIMIT_PER_MIN` | batas request ingest |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | opsional, pengingat |

## 10. Rencana Deploy
1. Buat repo, `npm i`, `npx prisma migrate dev`, `npx prisma db seed`.
2. Siapkan PostgreSQL terkelola; set env vars.
3. Deploy ke Railway/Render (atau Vercel + Neon).
4. Buat akun Owner, ganti kata sandi awal.
5. Buat WorkerClient; simpan key id + secret di sisi worker (jangan di repo).
6. Uji ingest dengan payload contoh; pastikan masuk Review Queue.
7. Aktifkan backup harian dan monitoring error.
