export type UserRole = 'OWNER' | 'VIEWER';

export type WindowTag =
  | 'LATE_FALL_2027'
  | 'SPRING_2028'
  | 'FALL_2028'
  | 'DEPRIORITIZED_EARLY_2027';

export type TierType = 'Reach' | 'Target' | 'Safe';

export type ConfidenceLevel =
  | 'HIGH_OFFICIAL'
  | 'ESTIMATED_PREVIOUS_CYCLE'
  | 'SECONDARY_VERIFIED'
  | 'NEEDS_VERIFICATION';

export type ReviewStatus = 'APPROVED' | 'PENDING_REVIEW' | 'REJECTED' | 'SUPERSEDED';

export interface Program {
  id: string;
  externalKey: string;
  university: string;
  programName: string;
  country: string;
  region: 'Timur Tengah' | 'Australia' | 'Eropa' | 'Asia';
  field: string;
  degree: 'S2' | 'S3' | 'S2/S3';
  intake: string;
  windowTag: WindowTag;
  tier: TierType;
  deadline: string; // YYYY-MM-DD
  isEstimatedDeadline: boolean;
  deadlineBasis: string;
  greRequired: 'Wajib' | 'Opsional' | 'Tidak Wajib';
  ieltsMinOverall: number;
  ieltsMinBand: number;
  toeflMin: number;
  gpaMin: string;
  fundingType: string;
  stipendSummary: string;
  tuitionCoverage: string;
  familySupportSummary: string;
  remoteWorkPolicy: string;
  requirements: string[];
  linkedScholarshipKeys: string[];
  sourceUrl: string;
  verifiedAt: string; // YYYY-MM-DD
  confidence: ConfidenceLevel;
  reviewStatus: ReviewStatus;
  notes: string;
}

export interface Scholarship {
  id: string;
  externalKey: string;
  name: string;
  provider: string;
  region: string;
  openDate: string;
  closeDate: string;
  isEstimated: boolean;
  isPrerequisite: boolean;
  coverage: string;
  monthlyStipend: string;
  familyAllowance: string;
  bondRequirement: string;
  status: 'Terbuka' | 'Mendatang' | 'Prasyarat Aktif' | 'Tutup';
  sourceUrl: string;
  verifiedAt: string;
  confidence: ConfidenceLevel;
  notes: string;
}

export interface DeadlineItem {
  id: string;
  externalKey: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: 'Program' | 'Beasiswa' | 'Tes' | 'Dokumen';
  relatedKey: string;
  windowTag: WindowTag;
  isEstimated: boolean;
  isPrerequisite?: boolean;
  basis?: string;
  sourceUrl: string;
  verifiedAt: string;
  confidence: ConfidenceLevel;
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  targetDate: string;
  progress: number; // 0-100
  status: 'Belum Mulai' | 'Berjalan' | 'Selesai' | 'Berisiko';
  deliverable: string;
}

export interface Goal {
  id: string;
  title: string;
  horizon: string;
  description: string;
  priority: 'P1' | 'P2' | 'P3';
  ownerNote: string;
}

export type KanbanColumn =
  | 'Backlog'
  | 'To Do'
  | 'In Progress'
  | 'Blocked'
  | 'Review'
  | 'Done';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  column: KanbanColumn;
  priority: 'P1' | 'P2' | 'P3';
  startDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  milestoneId?: string;
  applicationId?: string;
  prepModuleId?: string;
  deadlineKey?: string;
  dependsOnIds: string[];
  tags: string[];
  assignee: string;
}

export type ApplicationStage =
  | 'Researching'
  | 'Shortlisted'
  | 'Preparing'
  | 'Ready to Submit'
  | 'Submitted'
  | 'Interview'
  | 'Offer'
  | 'Rejected'
  | 'Accepted';

export interface StageHistoryEvent {
  id: string;
  fromStage: ApplicationStage | null;
  toStage: ApplicationStage;
  changedAt: string; // ISO
  note: string;
}

export interface ApplicationRequirement {
  id: string;
  label: string;
  done: boolean;
}

export interface ApplicationRecord {
  id: string;
  programId: string;
  programKey: string;
  programTitle: string;
  university: string;
  tier: TierType;
  stage: ApplicationStage;
  deadline: string;
  scholarshipPlan: string;
  portalUrl: string;
  requirements: ApplicationRequirement[];
  history: StageHistoryEvent[];
  notes: string;
}

export type DocumentStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Draft Ready'
  | 'Submitted'
  | 'Verified';

export interface DocumentItem {
  id: string;
  title: string;
  category: 'Akademik' | 'Esai & Riset' | 'Rekomendasi' | 'Identitas & Keluarga' | 'Beasiswa';
  status: DocumentStatus;
  dueDate: string;
  fileUrl: string;
  version: string;
  relatedPrograms: string;
  notes: string;
}

export interface PrepChecklistItem {
  id: string;
  label: string;
  weekPlan: string;
  done: boolean;
}

export interface StudySession {
  id: string;
  moduleId: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  focus: string;
  notes: string;
}

export interface MockTestScore {
  id: string;
  moduleId: string;
  date: string; // YYYY-MM-DD
  label: string;
  overall: number;
  sections: Record<string, number>;
  notes: string;
}

export interface PrepModule {
  id: string;
  slug: string;
  title: string;
  category: 'Tes Bahasa' | 'Tes Akademik' | 'Dokumen & Esai' | 'Outreach & Beasiswa';
  targetSummary: string;
  targetScore?: number;
  minBandScore?: number;
  sectionKeys: string[];
  requiredByPrograms?: string[];
  weeklyHoursTarget: number;
  checklist: PrepChecklistItem[];
}

export type SupervisorStatus =
  | 'Target Riset'
  | 'Draft Email'
  | 'Email Terkirim'
  | 'Follow-up'
  | 'Dibalas Positif'
  | 'Jadwal Meeting'
  | 'Tidak Tersedia';

export interface Supervisor {
  id: string;
  name: string;
  university: string;
  programKey: string;
  labName: string;
  researchFocus: string;
  email: string;
  status: SupervisorStatus;
  lastContactDate: string;
  nextAction: string;
  profileUrl: string;
  notes: string;
}

export interface BudgetItem {
  id: string;
  category: 'Tes & Sertifikasi' | 'Biaya Aplikasi' | 'Legalisasi & Dokumen' | 'Visa & Medis' | 'Dana Darurat Keluarga';
  itemName: string;
  estimatedIdr: number;
  actualIdr: number;
  targetDate: string;
  status: 'Direncanakan' | 'Dialokasikan' | 'Terbayar';
  notes: string;
}

export interface FamilyMatrixRow {
  id: string;
  country: string;
  targetUniversities: string;
  dependentVisa: string;
  housingSupport: string;
  maternityInsurance: string;
  maternityRiskLevel: 'Rendah' | 'Sedang' | 'Tinggi';
  remoteWorkRule: string;
  childcareNotes: string;
  sourceUrl: string;
  verifiedAt: string;
}

export type ResearchJobStatus =
  | 'DRAFT'
  | 'QUEUED'
  | 'DISPATCHED'
  | 'IN_PROGRESS'
  | 'RESULTS_RECEIVED'
  | 'IN_REVIEW'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export interface ResearchJob {
  id: string;
  title: string;
  instructions: string;
  targetType: 'program' | 'scholarship' | 'deadline' | 'requirement' | 'source';
  targetKey: string;
  priority: 'P1' | 'P2' | 'P3';
  status: ResearchJobStatus;
  workerClientId: string;
  leaseUntil?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewItem {
  id: string;
  batchId: string;
  jobId: string;
  entity: 'university' | 'program' | 'scholarship' | 'deadline' | 'requirement' | 'source';
  operation: 'upsert';
  externalKey: string;
  changeType: 'create' | 'update';
  status: ReviewStatus;
  beforeData: Record<string, unknown>;
  proposedData: Record<string, unknown>;
  sourceUrl: string;
  verifiedAt: string;
  confidence: ConfidenceLevel;
  summary: string;
  reviewerNote?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string; // ISO UTC, displayed in WIB
  actor: string;
  actorRole: 'OWNER' | 'WORKER' | 'SYSTEM';
  action: string;
  entityType: string;
  entityKey: string;
  summary: string;
  beforeSummary: string;
  afterSummary: string;
  source: string;
}

export interface WorkerClient {
  id: string;
  name: string;
  keyId: string;
  secretPreview: string;
  callbackUrl: string;
  isActive: boolean;
  lastSeenAt: string;
  createdAt: string;
}

export interface WorkspaceState {
  profile: {
    ownerName: string;
    ownerEmail: string;
    background: string;
    timezone: string;
    targetWindow: string;
    viewerEmails: string[];
    alerts: {
      gpaVerified: boolean;
      ieltsScoreReady: boolean;
      oshcPregnancyReviewed: boolean;
    };
  };
  programs: Program[];
  scholarships: Scholarship[];
  deadlines: DeadlineItem[];
  goals: Goal[];
  milestones: Milestone[];
  tasks: TaskItem[];
  applications: ApplicationRecord[];
  documents: DocumentItem[];
  prepModules: PrepModule[];
  studySessions: StudySession[];
  mockTests: MockTestScore[];
  supervisors: Supervisor[];
  budgetItems: BudgetItem[];
  familyMatrix: FamilyMatrixRow[];
  researchJobs: ResearchJob[];
  reviewItems: ReviewItem[];
  auditLogs: AuditLogEntry[];
  workerClients: WorkerClient[];
}
