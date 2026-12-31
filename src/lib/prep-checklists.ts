import type { PrepModuleType } from "@/lib/prep-meta";

export const IELTS_ACCEPTANCE_CHECKLIST = [
  "Register for IELTS test date",
  "Complete Listening practice tests",
  "Complete Reading practice tests",
  "Complete Writing Task 1 practice",
  "Complete Writing Task 2 practice",
  "Complete Speaking mock interviews",
  "Review weak areas",
  "Take official mock test",
] as const;

const CHECKLISTS: Record<PrepModuleType, string[]> = {
  IELTS: [...IELTS_ACCEPTANCE_CHECKLIST],
  TOEFL: [
    "Putuskan TOEFL hanya jika hasil IELTS kurang atau kampus target lebih cocok dengan TOEFL.",
    "Pelajari format terbaru TOEFL iBT dan skala penilaian yang berlaku.",
    "Latihan Reading, Listening, Speaking, Writing masing-masing 2x per minggu.",
    "Speaking: latihan independent & integrated dengan rekaman.",
    "Writing: integrated writing + academic discussion.",
    "2 tryout penuh sebelum tes resmi.",
  ],
  GRE: [
    "Putuskan perlu/tidak setelah IPK diketahui dan shortlist final.",
    "Tes diagnostik Quant, Verbal, Analytical Writing.",
    "Quant: aritmetika, aljabar, geometri, data analysis — latihan soal harian.",
    "Verbal: kosakata akademik, reading comprehension, text completion.",
    "Analytical Writing: 4 esai latihan \"Analyze an Issue\".",
    "3 tryout penuh.",
    "Target jika diambil: Quant ≥ 160, Verbal ≥ 150.",
    "Jadwal: siapkan Juni–Agustus 2027 untuk aplikasi Fall 2028 / Khalifa Fall 2028.",
  ],
  SOP: [
    "Kumpulkan bahan: riwayat akademik, proyek, pengalaman ops/data, mengajar.",
    "Tentukan narasi studi dan riset.",
    "Draft 1 (umum).",
    "Varian per program: sebutkan lab/profesor dan mata kuliah relevan.",
    "Review oleh dosen/mentor; revisi minimal 2 kali.",
    "Cek batas kata tiap kampus.",
    "Finalisasi 2 minggu sebelum deadline.",
  ],
  RESEARCH_PROPOSAL: [
    "Pilih 1–2 topik riset.",
    "Tulis latar belakang, pertanyaan riset, metode, kontribusi, referensi.",
    "Selaraskan dengan riset calon pembimbing.",
    "Siapkan research statement untuk program PhD yang mewajibkannya.",
  ],
  LOR_COORDINATION: [
    "Tentukan 3 pemberi rekomendasi.",
    "Hubungi minimal 4–6 minggu sebelum deadline.",
    "Kirim brag sheet: CV, SOP draft, daftar pencapaian, deadline tiap kampus.",
    "Kirim pengingat H-7.",
    "Ucapkan terima kasih setelah terkirim.",
  ],
  SUPERVISOR_OUTREACH: [
    "Pilih 3–5 profesor per kampus target.",
    "Baca 2 paper terbaru tiap profesor.",
    "Tulis email singkat: perkenalan, minat riset, kecocokan, lampiran CV.",
    "Follow-up setelah 7–10 hari jika belum dibalas.",
    "Catat status di tracker.",
  ],
  LPDP: [
    "LPDP Tahap 1 sesuai jadwal resmi; siapkan Tahap 2 jika terlewat.",
    "Siapkan sertifikat bahasa yang masih berlaku.",
    "Tulis esai komitmen kembali dan rencana kontribusi.",
    "Siapkan surat rekomendasi sesuai format LPDP.",
    "Latihan Tes Bakat Skolastik (untuk jalur non-LoA).",
    "Latihan wawancara substansi: motivasi, rencana studi, kontribusi, kepemimpinan.",
    "Siapkan jawaban tentang keluarga dan rencana kepulangan.",
  ],
};

export function checklistForType(type: PrepModuleType): string[] {
  return CHECKLISTS[type] ?? [];
}
