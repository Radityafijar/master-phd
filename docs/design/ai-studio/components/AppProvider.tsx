'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
type User = { uid: string; email: string | null; displayName: string | null };
import { INITIAL_WORKSPACE_STATE } from '@/lib/seed-data';
import type {
  ApplicationRecord,
  ApplicationStage,
  AuditLogEntry,
  BudgetItem,
  DocumentItem,
  DocumentStatus,
  Goal,
  KanbanColumn,
  Milestone,
  MockTestScore,
  Program,
  ResearchJob,
  ResearchJobStatus,
  ReviewItem,
  StudySession,
  Supervisor,
  SupervisorStatus,
  TaskItem,
  UserRole,
  WorkerClient,
  WorkspaceState,
} from '@/lib/types';

const STORAGE_KEY = 'grad_school_pm_raditya_v2';
const ROLE_STORAGE_KEY = 'grad_school_pm_role_v2';

export interface ToastMessage {
  id: string;
  title: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextValue {
  state: WorkspaceState;
  role: UserRole;
  isOwner: boolean;
  setRole: (next: UserRole) => void;
  hydrated: boolean;
  authUser: User | null;
  authReady: boolean;
  cloudStatus: 'local' | 'syncing' | 'synced' | 'error';
  cloudError: string | null;
  signInGoogle: () => Promise<void>;
  signOutAll: () => Promise<void>;
  syncToCloud: () => Promise<void>;
  toasts: ToastMessage[];
  pushToast: (title: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Alerts & Profile
  toggleAlertFlag: (key: keyof WorkspaceState['profile']['alerts']) => void;
  addViewerEmail: (email: string) => void;
  removeViewerEmail: (email: string) => void;

  // Programs
  addProgram: (program: Omit<Program, 'id'>) => void;

  // Goals & Milestones
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  addMilestone: (milestone: Omit<Milestone, 'id'>) => void;
  updateMilestoneProgress: (id: string, progress: number, status?: Milestone['status']) => void;

  // Tasks
  addTask: (task: Omit<TaskItem, 'id'>) => void;
  moveTaskColumn: (taskId: string, column: KanbanColumn) => void;
  deleteTask: (taskId: string) => void;

  // Applications
  createApplicationFromProgram: (program: Program) => ApplicationRecord | null;
  moveApplicationStage: (appId: string, nextStage: ApplicationStage, note?: string) => void;
  toggleApplicationRequirement: (appId: string, reqId: string) => void;

  // Documents
  addDocument: (docItem: Omit<DocumentItem, 'id'>) => void;
  updateDocumentStatus: (docId: string, status: DocumentStatus) => void;
  updateDocumentUrl: (docId: string, fileUrl: string) => void;

  // Prep
  togglePrepChecklist: (moduleId: string, itemId: string) => void;
  addPrepChecklistItem: (moduleId: string, label: string, weekPlan: string) => void;
  addStudySession: (session: Omit<StudySession, 'id'>) => void;
  addMockTest: (score: Omit<MockTestScore, 'id'>) => void;

  // Supervisors
  addSupervisor: (sup: Omit<Supervisor, 'id'>) => void;
  updateSupervisorStatus: (supId: string, status: SupervisorStatus) => void;

  // Budget
  addBudgetItem: (item: Omit<BudgetItem, 'id'>) => void;
  updateBudgetStatus: (id: string, status: BudgetItem['status'], actualIdr?: number) => void;

  // Research Jobs & Review Queue
  addResearchJob: (job: Omit<ResearchJob, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => ResearchJob | null;
  updateResearchJobStatus: (jobId: string, status: ResearchJobStatus, errorMessage?: string) => void;
  addIncomingReviewItem: (item: ReviewItem) => void;
  approveReviewItem: (reviewId: string, editedData?: Record<string, unknown>, note?: string) => void;
  rejectReviewItem: (reviewId: string, note: string) => void;

  // Worker Clients & Reset
  addWorkerClient: (name: string, callbackUrl: string) => { keyId: string; secretOnce: string } | null;
  rotateWorkerKey: (clientId: string) => string | null;
  toggleWorkerClient: (clientId: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

function makeAudit(
  actor: string,
  actorRole: AuditLogEntry['actorRole'],
  action: string,
  entityType: string,
  entityKey: string,
  summary: string,
  beforeSummary: string,
  afterSummary: string,
  source: string,
): AuditLogEntry {
  return {
    id: uid('aud'),
    timestamp: new Date().toISOString(),
    actor,
    actorRole,
    action,
    entityType,
    entityKey,
    summary,
    beforeSummary,
    afterSummary,
    source,
  };
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Terjadi kesalahan tidak terduga.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-rose-200 bg-white p-6 shadow-sm space-y-3">
            <h1 className="text-base font-bold text-slate-900">Terjadi Gangguan Aplikasi</h1>
            <p className="text-sm text-slate-600 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                if (typeof window !== 'undefined') window.location.reload();
              }}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(INITIAL_WORKSPACE_STATE);
  const [role, setRoleState] = useState<UserRole>('OWNER');
  const [hydrated, setHydrated] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isOwner = role === 'OWNER';

  const pushToast = useCallback((title: string, tone: ToastMessage['tone'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, title, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<WorkspaceState>;
        if (parsed && Array.isArray(parsed.programs)) {
          setState({ ...INITIAL_WORKSPACE_STATE, ...parsed });
        }
      }
      const savedRole = window.localStorage.getItem(ROLE_STORAGE_KEY);
      if (savedRole === 'OWNER' || savedRole === 'VIEWER') {
        setRoleState(savedRole);
      }
    } catch {
      // Fallback to initial seed state
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage on state changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Subscribe to cloud Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (user) {
        setCloudStatus('syncing');
        const wsRef = doc(db, 'workspaces', user.uid);
        getDoc(wsRef)
          .then((snap) => {
            if (snap.exists()) {
              const data = snap.data();
              if (data && typeof data.name === 'string') {
                setCloudStatus('synced');
              }
            } else {
              setCloudStatus('local');
            }
          })
          .catch((err) => {
            console.warn('cloud store initial read skipped:', err);
            setCloudStatus('local');
          });
      } else {
        setCloudStatus('local');
      }
    });
    return unsubscribe;
  }, []);

  const syncToCloud = useCallback(async () => {
    if (!authUser) {
      pushToast('Masuk dengan Google terlebih dahulu untuk sinkronisasi cloud store.', 'info');
      return;
    }
    setCloudStatus('syncing');
    setCloudError(null);
    const wsPath = `workspaces/${authUser.uid}`;
    try {
      await setDoc(
        doc(db, 'workspaces', authUser.uid),
        {
          ownerId: authUser.uid,
          name: 'Grad School PM — Raditya',
          timezone: state.profile.timezone,
          targetWindow: state.profile.targetWindow,
          viewerEmails: state.profile.viewerEmails.slice(0, 5),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      const snapshotPath = `workspaces/${authUser.uid}/items/workspace-summary`;
      await setDoc(doc(db, 'workspaces', authUser.uid, 'items', 'workspace-summary'), {
        ownerId: authUser.uid,
        entityType: 'program',
        externalKey: 'WS-SUMMARY',
        status: 'ACTIVE',
        data: {
          programsCount: state.programs.length,
          tasksCount: state.tasks.length,
          applicationsCount: state.applications.length,
          pendingReviews: state.reviewItems.filter((r) => r.status === 'PENDING_REVIEW').length,
        },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCloudStatus('synced');
      pushToast('Metadata workspace tersinkron ke cloud cloud store.');
      void snapshotPath;
    } catch (err) {
      setCloudStatus('error');
      setCloudError('Sinkronisasi cloud store gagal. Pastikan email terverifikasi dan aturan akses sesuai.');
      try {
        handlecloud storeError(err, OperationType.WRITE, wsPath);
      } catch {
        // Logged structured cloud storeErrorInfo
      }
    }
  }, [authUser, state, pushToast]);

  const signInGoogle = useCallback(async () => {
    try {
      await signInWithGoogle();
      pushToast('Berhasil masuk dengan akun Google.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      pushToast(msg, 'error');
    }
  }, [pushToast]);

  const signOutAll = useCallback(async () => {
    try {
      await signOutcloud();
      pushToast('Berhasil keluar dari akun Google.', 'info');
    } catch {
      pushToast('Gagal keluar dari sesi.', 'error');
    }
  }, [pushToast]);

  const setRole = useCallback(
    (next: UserRole) => {
      setRoleState(next);
      try {
        window.localStorage.setItem(ROLE_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      pushToast(
        next === 'OWNER'
          ? 'Berpindah ke peran Owner (akses penuh).'
          : 'Berpindah ke peran Viewer (hanya baca).',
        'info',
      );
    },
    [pushToast],
  );

  const guardOwner = useCallback((): boolean => {
    if (!isOwner) {
      pushToast('Aksi ditolak: peran Viewer tidak memiliki hak ubah.', 'warning');
      return false;
    }
    return true;
  }, [isOwner, pushToast]);

  const toggleAlertFlag = useCallback(
    (key: keyof WorkspaceState['profile']['alerts']) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          alerts: { ...prev.profile.alerts, [key]: !prev.profile.alerts[key] },
        },
      }));
    },
    [guardOwner],
  );

  const addViewerEmail = useCallback(
    (email: string) => {
      if (!guardOwner()) return;
      const clean = email.trim().toLowerCase();
      if (!clean || !clean.includes('@')) return;
      setState((prev) => {
        if (prev.profile.viewerEmails.includes(clean)) return prev;
        return {
          ...prev,
          profile: {
            ...prev.profile,
            viewerEmails: [...prev.profile.viewerEmails.slice(0, 4), clean],
          },
          auditLogs: [
            makeAudit(
              prev.profile.ownerName,
              'OWNER',
              'VIEWER_ADDED',
              'workspace',
              'SETTINGS',
              `Menambahkan akun viewer ${clean}`,
              `viewerCount: ${prev.profile.viewerEmails.length}`,
              `viewerAdded: ${clean}`,
              'UI Pengaturan',
            ),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast(`Email viewer ${clean} ditambahkan.`);
    },
    [guardOwner, pushToast],
  );

  const removeViewerEmail = useCallback(
    (email: string) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          viewerEmails: prev.profile.viewerEmails.filter((e) => e !== email),
        },
      }));
      pushToast(`Akses viewer ${email} dicabut.`, 'info');
    },
    [guardOwner, pushToast],
  );

  const addProgram = useCallback(
    (program: Omit<Program, 'id'>) => {
      if (!guardOwner()) return;
      const newItem: Program = { ...program, id: uid('prg') };
      setState((prev) => ({
        ...prev,
        programs: [newItem, ...prev.programs],
        auditLogs: [
          makeAudit(
            prev.profile.ownerName,
            'OWNER',
            'PROGRAM_CREATED',
            'program',
            newItem.externalKey,
            `Menambahkan program ${newItem.university} — ${newItem.programName}`,
            '—',
            `deadline: ${newItem.deadline}, tier: ${newItem.tier}`,
            newItem.sourceUrl || 'UI Program',
          ),
          ...prev.auditLogs,
        ],
      }));
      pushToast(`Program ${newItem.university} berhasil ditambahkan.`);
    },
    [guardOwner, pushToast],
  );

  const addGoal = useCallback(
    (goal: Omit<Goal, 'id'>) => {
      if (!guardOwner()) return;
      const item: Goal = { ...goal, id: uid('goal') };
      setState((prev) => ({ ...prev, goals: [...prev.goals, item] }));
      pushToast('Goal baru ditambahkan.');
    },
    [guardOwner, pushToast],
  );

  const addMilestone = useCallback(
    (milestone: Omit<Milestone, 'id'>) => {
      if (!guardOwner()) return;
      const item: Milestone = { ...milestone, id: uid('ms') };
      setState((prev) => ({ ...prev, milestones: [...prev.milestones, item] }));
      pushToast('Milestone baru ditambahkan.');
    },
    [guardOwner, pushToast],
  );

  const updateMilestoneProgress = useCallback(
    (id: string, progress: number, status?: Milestone['status']) => {
      if (!guardOwner()) return;
      const clamped = Math.max(0, Math.min(100, progress));
      setState((prev) => ({
        ...prev,
        milestones: prev.milestones.map((m) =>
          m.id === id
            ? {
                ...m,
                progress: clamped,
                status: status ?? (clamped === 100 ? 'Selesai' : clamped > 0 ? 'Berjalan' : 'Belum Mulai'),
              }
            : m,
        ),
      }));
    },
    [guardOwner],
  );

  const addTask = useCallback(
    (task: Omit<TaskItem, 'id'>) => {
      if (!guardOwner()) return;
      const newTask: TaskItem = { ...task, id: uid('tsk') };
      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
        auditLogs: [
          makeAudit(
            prev.profile.ownerName,
            'OWNER',
            'TASK_CREATED',
            'task',
            newTask.id,
            `Menambahkan tugas "${newTask.title}"`,
            '—',
            `column: ${newTask.column}, due: ${newTask.dueDate}`,
            'UI Kanban Tugas',
          ),
          ...prev.auditLogs,
        ],
      }));
      pushToast(`Tugas "${newTask.title}" ditambahkan.`);
    },
    [guardOwner, pushToast],
  );

  const moveTaskColumn = useCallback(
    (taskId: string, column: KanbanColumn) => {
      if (!guardOwner()) return;
      setState((prev) => {
        const target = prev.tasks.find((t) => t.id === taskId);
        if (!target || target.column === column) return prev;
        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, column } : t)),
          auditLogs: [
            makeAudit(
              prev.profile.ownerName,
              'OWNER',
              'TASK_MOVED',
              'task',
              taskId,
              `Memindahkan tugas "${target.title}" ke ${column}`,
              `column: ${target.column}`,
              `column: ${column}`,
              'UI Kanban Tugas',
            ),
            ...prev.auditLogs,
          ],
        };
      });
    },
    [guardOwner],
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      pushToast('Tugas dihapus.', 'info');
    },
    [guardOwner, pushToast],
  );

  const createApplicationFromProgram = useCallback(
    (program: Program): ApplicationRecord | null => {
      if (!guardOwner()) return null;
      const existingApp = state.applications.find((a) => a.programId === program.id);
      if (existingApp) {
        pushToast('Aplikasi untuk program ini sudah ada di pipeline.', 'info');
        return existingApp;
      }
      const created: ApplicationRecord = {
        id: uid('app'),
        programId: program.id,
        programKey: program.externalKey,
        programTitle: program.programName,
        university: program.university,
        tier: program.tier,
        stage: 'Shortlisted',
        deadline: program.deadline,
        scholarshipPlan: program.fundingType,
        portalUrl: program.sourceUrl,
        requirements: program.requirements.map((label, idx) => ({
          id: uid(`req-${idx}`),
          label,
          done: false,
        })),
        history: [
          {
            id: uid('ev'),
            fromStage: null,
            toStage: 'Shortlisted',
            changedAt: new Date().toISOString(),
            note: 'Dibuat dari halaman Detail Program.',
          },
        ],
        notes: program.notes,
      };
      setState((prev) => ({
        ...prev,
        applications: [created, ...prev.applications],
        auditLogs: [
          makeAudit(
            prev.profile.ownerName,
            'OWNER',
            'APPLICATION_CREATED',
            'application',
            program.externalKey,
            `Membuat pipeline aplikasi untuk ${program.university} — ${program.programName}`,
            '—',
            'stage: Shortlisted',
            'UI Detail Program',
          ),
          ...prev.auditLogs,
        ],
      }));
      pushToast(`Aplikasi ${program.university} ditambahkan ke Pipeline.`);
      return created;
    },
    [guardOwner, state.applications, pushToast],
  );

  const moveApplicationStage = useCallback(
    (appId: string, nextStage: ApplicationStage, note = '') => {
      if (!guardOwner()) return;
      setState((prev) => {
        const target = prev.applications.find((a) => a.id === appId);
        if (!target || target.stage === nextStage) return prev;
        const event = {
          id: uid('ev'),
          fromStage: target.stage,
          toStage: nextStage,
          changedAt: new Date().toISOString(),
          note: note.trim() || `Dipindahkan dari ${target.stage} ke ${nextStage}.`,
        };
        return {
          ...prev,
          applications: prev.applications.map((a) =>
            a.id === appId ? { ...a, stage: nextStage, history: [event, ...a.history] } : a,
          ),
          auditLogs: [
            makeAudit(
              prev.profile.ownerName,
              'OWNER',
              'STAGE_CHANGED',
              'application',
              target.programKey,
              `Memindahkan ${target.university} ke tahap ${nextStage}`,
              `stage: ${target.stage}`,
              `stage: ${nextStage}`,
              'UI Pipeline Aplikasi',
            ),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast(`Tahap aplikasi diperbarui ke ${nextStage}.`);
    },
    [guardOwner, pushToast],
  );

  const toggleApplicationRequirement = useCallback(
    (appId: string, reqId: string) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        applications: prev.applications.map((a) =>
          a.id === appId
            ? {
                ...a,
                requirements: a.requirements.map((r) =>
                  r.id === reqId ? { ...r, done: !r.done } : r,
                ),
              }
            : a,
        ),
      }));
    },
    [guardOwner],
  );

  const addDocument = useCallback(
    (docItem: Omit<DocumentItem, 'id'>) => {
      if (!guardOwner()) return;
      const item: DocumentItem = { ...docItem, id: uid('doc') };
      setState((prev) => ({ ...prev, documents: [item, ...prev.documents] }));
      pushToast(`Dokumen "${item.title}" ditambahkan.`);
    },
    [guardOwner, pushToast],
  );

  const updateDocumentStatus = useCallback(
    (docId: string, status: DocumentStatus) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) => (d.id === docId ? { ...d, status } : d)),
      }));
      pushToast(`Status dokumen diubah menjadi ${status}.`);
    },
    [guardOwner, pushToast],
  );

  const updateDocumentUrl = useCallback(
    (docId: string, fileUrl: string) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        documents: prev.documents.map((d) => (d.id === docId ? { ...d, fileUrl } : d)),
      }));
      pushToast('Tautan dokumen diperbarui.');
    },
    [guardOwner, pushToast],
  );

  const togglePrepChecklist = useCallback(
    (moduleId: string, itemId: string) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        prepModules: prev.prepModules.map((m) =>
          m.id === moduleId
            ? {
                ...m,
                checklist: m.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
              }
            : m,
        ),
      }));
    },
    [guardOwner],
  );

  const addPrepChecklistItem = useCallback(
    (moduleId: string, label: string, weekPlan: string) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        prepModules: prev.prepModules.map((m) =>
          m.id === moduleId
            ? {
                ...m,
                checklist: [...m.checklist, { id: uid('chk'), label, weekPlan, done: false }],
              }
            : m,
        ),
      }));
      pushToast('Item checklist ditambahkan.');
    },
    [guardOwner, pushToast],
  );

  const addStudySession = useCallback(
    (session: Omit<StudySession, 'id'>) => {
      if (!guardOwner()) return;
      const item: StudySession = { ...session, id: uid('ss') };
      setState((prev) => ({
        ...prev,
        studySessions: [item, ...prev.studySessions],
      }));
      pushToast(`Sesi belajar ${item.durationMinutes} menit dicatat.`);
    },
    [guardOwner, pushToast],
  );

  const addMockTest = useCallback(
    (score: Omit<MockTestScore, 'id'>) => {
      if (!guardOwner()) return;
      const item: MockTestScore = { ...score, id: uid('mt') };
      setState((prev) => ({
        ...prev,
        mockTests: [...prev.mockTests, item],
        auditLogs: [
          makeAudit(
            prev.profile.ownerName,
            'OWNER',
            'MOCK_TEST_RECORDED',
            'mockTest',
            item.moduleId,
            `Mencatat skor tryout "${item.label}" (Overall: ${item.overall})`,
            '—',
            JSON.stringify(item.sections),
            'UI Persiapan Belajar',
          ),
          ...prev.auditLogs,
        ],
      }));
      pushToast(`Skor tryout "${item.label}" disimpan.`);
    },
    [guardOwner, pushToast],
  );

  const addSupervisor = useCallback(
    (sup: Omit<Supervisor, 'id'>) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        supervisors: [{ ...sup, id: uid('sup') }, ...prev.supervisors],
      }));
      pushToast(`Calon pembimbing ${sup.name} ditambahkan.`);
    },
    [guardOwner, pushToast],
  );

  const updateSupervisorStatus = useCallback(
    (supId: string, status: SupervisorStatus) => {
      if (!guardOwner()) return;
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => ({
        ...prev,
        supervisors: prev.supervisors.map((s) =>
          s.id === supId ? { ...s, status, lastContactDate: today } : s,
        ),
      }));
      pushToast(`Status outreach diperbarui ke ${status}.`);
    },
    [guardOwner, pushToast],
  );

  const addBudgetItem = useCallback(
    (item: Omit<BudgetItem, 'id'>) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        budgetItems: [{ ...item, id: uid('bud') }, ...prev.budgetItems],
      }));
      pushToast('Pos anggaran ditambahkan.');
    },
    [guardOwner, pushToast],
  );

  const updateBudgetStatus = useCallback(
    (id: string, status: BudgetItem['status'], actualIdr?: number) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        budgetItems: prev.budgetItems.map((b) =>
          b.id === id ? { ...b, status, actualIdr: actualIdr ?? b.actualIdr } : b,
        ),
      }));
      pushToast('Status anggaran diperbarui.');
    },
    [guardOwner, pushToast],
  );

  const addResearchJob = useCallback(
    (job: Omit<ResearchJob, 'id' | 'createdAt' | 'updatedAt' | 'status'>): ResearchJob | null => {
      if (!guardOwner()) return null;
      const now = new Date().toISOString();
      const created: ResearchJob = {
        ...job,
        id: uid('job'),
        status: 'QUEUED',
        createdAt: now,
        updatedAt: now,
      };
      setState((prev) => ({
        ...prev,
        researchJobs: [created, ...prev.researchJobs],
        auditLogs: [
          makeAudit(
            prev.profile.ownerName,
            'OWNER',
            'RESEARCH_JOB_CREATED',
            'researchJob',
            created.targetKey,
            `Membuat Research Job "${created.title}"`,
            '—',
            `status: QUEUED, priority: ${created.priority}`,
            'UI Research Jobs',
          ),
          ...prev.auditLogs,
        ],
      }));
      pushToast(`Research Job "${created.title}" masuk antrean QUEUED.`);
      return created;
    },
    [guardOwner, pushToast],
  );

  const updateResearchJobStatus = useCallback(
    (jobId: string, status: ResearchJobStatus, errorMessage?: string) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        researchJobs: prev.researchJobs.map((j) =>
          j.id === jobId
            ? { ...j, status, errorMessage, updatedAt: new Date().toISOString() }
            : j,
        ),
      }));
    },
    [guardOwner],
  );

  const addIncomingReviewItem = useCallback((item: ReviewItem) => {
    setState((prev) => {
      // Mark any older pending review for same externalKey as SUPERSEDED
      const updatedReviews = prev.reviewItems.map((existing) =>
        existing.status === 'PENDING_REVIEW' &&
        existing.entity === item.entity &&
        existing.externalKey === item.externalKey
          ? { ...existing, status: 'SUPERSEDED' as const }
          : existing,
      );
      return {
        ...prev,
        reviewItems: [item, ...updatedReviews],
        researchJobs: prev.researchJobs.map((j) =>
          j.id === item.jobId ? { ...j, status: 'IN_REVIEW', updatedAt: new Date().toISOString() } : j,
        ),
        auditLogs: [
          makeAudit(
            'ResearchBot-Alpha (HMAC Verified)',
            'WORKER',
            'INGEST_RECEIVED',
            item.entity,
            item.externalKey,
            `Hasil ingest batch ${item.batchId} diterima dan masuk Review Queue.`,
            JSON.stringify(item.beforeData),
            JSON.stringify(item.proposedData),
            item.sourceUrl,
          ),
          ...prev.auditLogs,
        ],
      };
    });
  }, []);

  const approveReviewItem = useCallback(
    (reviewId: string, editedData?: Record<string, unknown>, note?: string) => {
      if (!guardOwner()) return;
      setState((prev) => {
        const target = prev.reviewItems.find((r) => r.id === reviewId);
        if (!target || target.status !== 'PENDING_REVIEW') return prev;
        const applied = editedData ?? target.proposedData;

        let nextPrograms = prev.programs;
        let nextScholarships = prev.scholarships;
        let nextDeadlines = prev.deadlines;

        if (target.entity === 'program') {
          nextPrograms = prev.programs.map((p) =>
            p.externalKey === target.externalKey
              ? {
                  ...p,
                  ...(applied as Partial<Program>),
                  sourceUrl: target.sourceUrl,
                  verifiedAt: target.verifiedAt,
                  confidence: target.confidence,
                  reviewStatus: 'APPROVED',
                }
              : p,
          );
        } else if (target.entity === 'scholarship') {
          nextScholarships = prev.scholarships.map((s) =>
            s.externalKey === target.externalKey
              ? {
                  ...s,
                  ...(applied as Partial<typeof s>),
                  sourceUrl: target.sourceUrl,
                  verifiedAt: target.verifiedAt,
                  confidence: target.confidence,
                }
              : s,
          );
        } else if (target.entity === 'deadline') {
          const exists = prev.deadlines.some((d) => d.externalKey === target.externalKey);
          if (exists) {
            nextDeadlines = prev.deadlines.map((d) =>
              d.externalKey === target.externalKey
                ? {
                    ...d,
                    ...(applied as Partial<typeof d>),
                    sourceUrl: target.sourceUrl,
                    verifiedAt: target.verifiedAt,
                    confidence: target.confidence,
                  }
                : d,
            );
          }
        }

        const nextReviews = prev.reviewItems.map((r) =>
          r.id === reviewId
            ? {
                ...r,
                status: 'APPROVED' as const,
                proposedData: applied,
                reviewerNote: note || (editedData ? 'Diedit & disetujui Owner' : 'Disetujui Owner'),
              }
            : r,
        );

        // If all items for this job are no longer PENDING_REVIEW, mark job COMPLETED
        const remainingForJob = nextReviews.some(
          (r) => r.jobId === target.jobId && r.status === 'PENDING_REVIEW',
        );
        const nextJobs = prev.researchJobs.map((j) =>
          j.id === target.jobId && !remainingForJob
            ? { ...j, status: 'COMPLETED' as const, updatedAt: new Date().toISOString() }
            : j,
        );

        return {
          ...prev,
          programs: nextPrograms,
          scholarships: nextScholarships,
          deadlines: nextDeadlines,
          reviewItems: nextReviews,
          researchJobs: nextJobs,
          auditLogs: [
            makeAudit(
              prev.profile.ownerName,
              'OWNER',
              editedData ? 'REVIEW_EDITED_APPROVED' : 'REVIEW_APPROVED',
              target.entity,
              target.externalKey,
              `Menyetujui pembaruan ${target.entity} (${target.externalKey}) ke tabel live.${note ? ` Catatan: ${note}` : ''}`,
              JSON.stringify(target.beforeData),
              JSON.stringify(applied),
              target.sourceUrl,
            ),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast('Usulan disetujui dan langsung diterapkan ke data live.');
    },
    [guardOwner, pushToast],
  );

  const rejectReviewItem = useCallback(
    (reviewId: string, note: string) => {
      if (!guardOwner()) return;
      setState((prev) => {
        const target = prev.reviewItems.find((r) => r.id === reviewId);
        if (!target || target.status !== 'PENDING_REVIEW') return prev;
        const nextReviews = prev.reviewItems.map((r) =>
          r.id === reviewId ? { ...r, status: 'REJECTED' as const, reviewerNote: note || 'Ditolak oleh Owner' } : r,
        );
        const remainingForJob = nextReviews.some(
          (r) => r.jobId === target.jobId && r.status === 'PENDING_REVIEW',
        );
        const nextJobs = prev.researchJobs.map((j) =>
          j.id === target.jobId && !remainingForJob
            ? { ...j, status: 'COMPLETED' as const, updatedAt: new Date().toISOString() }
            : j,
        );
        return {
          ...prev,
          reviewItems: nextReviews,
          researchJobs: nextJobs,
          auditLogs: [
            makeAudit(
              prev.profile.ownerName,
              'OWNER',
              'REVIEW_REJECTED',
              target.entity,
              target.externalKey,
              `Menolak usulan ${target.entity} (${target.externalKey}). Alasan: ${note || 'Data tidak sesuai'}`,
              JSON.stringify(target.beforeData),
              'Data live dipertahankan (tidak berubah)',
              target.sourceUrl,
            ),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast('Usulan ditolak dan tercatat di Audit Log.', 'info');
    },
    [guardOwner, pushToast],
  );

  const addWorkerClient = useCallback(
    (name: string, callbackUrl: string): { keyId: string; secretOnce: string } | null => {
      if (!guardOwner()) return null;
      const keyId = `wk_${Math.random().toString(36).slice(2, 10)}`;
      const secretOnce = `whsec_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
      const preview = `whsec_••••••••••••${secretOnce.slice(-4)}`;
      const now = new Date().toISOString();
      const client: WorkerClient = {
        id: uid('wc'),
        name: name.trim(),
        keyId,
        secretPreview: preview,
        callbackUrl: callbackUrl.trim(),
        isActive: true,
        lastSeenAt: '—',
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        workerClients: [client, ...prev.workerClients],
        auditLogs: [
          makeAudit(
            prev.profile.ownerName,
            'OWNER',
            'WORKER_CLIENT_CREATED',
            'workerClient',
            keyId,
            `Membuat kunci HMAC worker baru untuk "${client.name}"`,
            '—',
            `keyId: ${keyId}`,
            'UI Pengaturan',
          ),
          ...prev.auditLogs,
        ],
      }));
      pushToast(`Worker client "${client.name}" berhasil dibuat.`);
      return { keyId, secretOnce };
    },
    [guardOwner, pushToast],
  );

  const rotateWorkerKey = useCallback(
    (clientId: string): string | null => {
      if (!guardOwner()) return null;
      const secretOnce = `whsec_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
      const preview = `whsec_••••••••••••${secretOnce.slice(-4)}`;
      setState((prev) => {
        const target = prev.workerClients.find((w) => w.id === clientId);
        if (!target) return prev;
        return {
          ...prev,
          workerClients: prev.workerClients.map((w) =>
            w.id === clientId ? { ...w, secretPreview: preview } : w,
          ),
          auditLogs: [
            makeAudit(
              prev.profile.ownerName,
              'OWNER',
              'WORKER_KEY_ROTATED',
              'workerClient',
              target.keyId,
              `Rotasi kunci HMAC untuk worker "${target.name}"`,
              target.secretPreview,
              preview,
              'UI Pengaturan',
            ),
            ...prev.auditLogs,
          ],
        };
      });
      pushToast('Kunci HMAC berhasil dirotasi. Simpan secret baru sekarang.');
      return secretOnce;
    },
    [guardOwner, pushToast],
  );

  const toggleWorkerClient = useCallback(
    (clientId: string) => {
      if (!guardOwner()) return;
      setState((prev) => ({
        ...prev,
        workerClients: prev.workerClients.map((w) =>
          w.id === clientId ? { ...w, isActive: !w.isActive } : w,
        ),
      }));
      pushToast('Status keaktifan worker diperbarui.', 'info');
    },
    [guardOwner, pushToast],
  );

  const resetDemoData = useCallback(() => {
    if (!guardOwner()) return;
    setState(INITIAL_WORKSPACE_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast('Data workspace dikembalikan ke data awal (seed v2).', 'info');
  }, [guardOwner, pushToast]);

  return (
    <AppErrorBoundary>
      <AppContext.Provider
        value={{
          state,
          role,
          isOwner,
          setRole,
          hydrated,
          authUser,
          authReady,
          cloudStatus,
          cloudError,
          signInGoogle,
          signOutAll,
          syncToCloud,
          toasts,
          pushToast,
          dismissToast,
          toggleAlertFlag,
          addViewerEmail,
          removeViewerEmail,
          addProgram,
          addGoal,
          addMilestone,
          updateMilestoneProgress,
          addTask,
          moveTaskColumn,
          deleteTask,
          createApplicationFromProgram,
          moveApplicationStage,
          toggleApplicationRequirement,
          addDocument,
          updateDocumentStatus,
          updateDocumentUrl,
          togglePrepChecklist,
          addPrepChecklistItem,
          addStudySession,
          addMockTest,
          addSupervisor,
          updateSupervisorStatus,
          addBudgetItem,
          updateBudgetStatus,
          addResearchJob,
          updateResearchJobStatus,
          addIncomingReviewItem,
          approveReviewItem,
          rejectReviewItem,
          addWorkerClient,
          rotateWorkerKey,
          toggleWorkerClient,
          resetDemoData,
        }}
      >
        {children}
      </AppContext.Provider>
    </AppErrorBoundary>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
