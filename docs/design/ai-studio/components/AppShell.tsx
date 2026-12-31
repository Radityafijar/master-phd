'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Bot,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  GanttChartSquare,
  GitCompare,
  GraduationCap,
  HeartHandshake,
  History,
  Kanban,
  LayoutDashboard,
  LogIn,
  Menu,
  Settings,
  ShieldCheck,
  Target,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  ownerOnly?: boolean;
  badgeCount?: number;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Ringkasan',
  '/programs': 'Program Studi',
  '/compare': 'Perbandingan Program',
  '/scholarships': 'Beasiswa',
  '/calendar': 'Kalender Deadline',
  '/goals': 'Goals & Milestone',
  '/tasks/board': 'Kanban Tugas',
  '/tasks/timeline': 'Timeline / Gantt',
  '/applications': 'Pipeline Aplikasi',
  '/documents': 'Checklist Dokumen',
  '/prep': 'Persiapan Belajar',
  '/supervisors': 'Supervisor Outreach',
  '/family': 'Budget & Keluarga',
  '/research-jobs': 'Research Jobs',
  '/review': 'Review Queue',
  '/audit': 'Audit Log',
  '/settings': 'Pengaturan',
  '/login': 'Masuk',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, role, isOwner, setRole, authUser, toasts, dismissToast } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingReviewCount = useMemo(
    () => state.reviewItems.filter((r) => r.status === 'PENDING_REVIEW').length,
    [state.reviewItems],
  );

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        heading: 'Utama',
        items: [
          { label: 'Ringkasan', href: '/', icon: LayoutDashboard },
          { label: 'Kalender', href: '/calendar', icon: CalendarDays },
          { label: 'Budget & Keluarga', href: '/family', icon: Wallet },
        ],
      },
      {
        heading: 'Riset & Shortlist',
        items: [
          { label: 'Program', href: '/programs', icon: GraduationCap },
          { label: 'Perbandingan', href: '/compare', icon: GitCompare },
          { label: 'Beasiswa', href: '/scholarships', icon: Award },
          { label: 'Supervisor', href: '/supervisors', icon: Users, ownerOnly: true },
        ],
      },
      {
        heading: 'Project Management',
        items: [
          { label: 'Goals & Milestone', href: '/goals', icon: Target },
          { label: 'Kanban Tugas', href: '/tasks/board', icon: Kanban, ownerOnly: true },
          { label: 'Timeline / Gantt', href: '/tasks/timeline', icon: GanttChartSquare },
          { label: 'Pipeline Aplikasi', href: '/applications', icon: ClipboardCheck, ownerOnly: true },
          { label: 'Dokumen', href: '/documents', icon: FileText, ownerOnly: true },
          { label: 'Persiapan Belajar', href: '/prep', icon: BookOpen, ownerOnly: true },
        ],
      },
      {
        heading: 'Worker AI & Sistem',
        items: [
          { label: 'Research Jobs', href: '/research-jobs', icon: Bot, ownerOnly: true },
          {
            label: 'Review Queue',
            href: '/review',
            icon: ShieldCheck,
            ownerOnly: true,
            badgeCount: pendingReviewCount,
          },
          { label: 'Audit Log', href: '/audit', icon: History, ownerOnly: true },
          { label: 'Pengaturan', href: '/settings', icon: Settings, ownerOnly: true },
        ],
      },
    ],
    [pendingReviewCount],
  );

  // Clean standalone layout for /login
  if (pathname === '/login') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        {children}
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  const currentTitle =
    ROUTE_TITLES[pathname] ??
    (pathname.startsWith('/programs/')
      ? 'Detail Program'
      : pathname.startsWith('/prep/')
        ? 'Detail Modul Persiapan'
        : 'Grad School PM');

  const isActiveHref = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavList = (onNavigate?: () => void) => (
    <nav aria-label="Navigasi utama" className="space-y-5 px-3 py-4">
      {navGroups.map((group) => {
        const visibleItems = group.items.filter((item) => isOwner || !item.ownerOnly);
        if (visibleItems.length === 0) return null;
        return (
          <div key={group.heading}>
            <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400">
              {group.heading}
            </div>
            <ul className="space-y-0.5">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = isActiveHref(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={cn(
                        'flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap',
                        active
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={cn(
                            'w-4 h-4 shrink-0',
                            active ? 'text-indigo-600' : 'text-slate-400',
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md text-[11px] font-mono font-semibold tabular-nums bg-orange-100 text-orange-700">
                          {item.badgeCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/90 z-30">
        <div className="h-15 px-5 flex items-center gap-2.5 border-b border-slate-200/80 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <Link
            href="/"
            className="font-bold text-[15px] tracking-tight text-slate-900 whitespace-nowrap truncate"
          >
            Grad School PM
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavList()}</div>

        {/* Bottom Profile & Role Control */}
        <div className="p-3.5 border-t border-slate-200/80 bg-slate-50/70 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {authUser?.displayName || state.profile.ownerName}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {role === 'OWNER' ? 'Owner • Akses Penuh' : 'Viewer • Hanya Baca'}
              </div>
            </div>
            <Link
              href="/login"
              aria-label="Halaman Login & Akun"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-white hover:text-indigo-600 border border-transparent hover:border-slate-200 transition-colors"
            >
              <LogIn className="w-4 h-4" />
            </Link>
          </div>
          <div
            role="group"
            aria-label="Ganti peran tampilan"
            className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70"
          >
            <button
              type="button"
              onClick={() => setRole('OWNER')}
              className={cn(
                'py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap',
                role === 'OWNER'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              Owner
            </button>
            <button
              type="button"
              onClick={() => setRole('VIEWER')}
              className={cn(
                'py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap',
                role === 'VIEWER'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              Viewer
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar (Desktop & Mobile <= 56px) */}
        <header className="sticky top-0 z-20 h-14 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 -ml-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 whitespace-nowrap">
                Grad School PM — Raditya
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Zona WIB (Asia/Jakarta)</span>
            </div>

            <div className="lg:hidden flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setRole('OWNER')}
                className={cn(
                  'px-2 py-1 rounded-md text-[11px] font-semibold',
                  role === 'OWNER' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600',
                )}
              >
                Owner
              </button>
              <button
                type="button"
                onClick={() => setRole('VIEWER')}
                className={cn(
                  'px-2 py-1 rounded-md text-[11px] font-semibold',
                  role === 'VIEWER' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600',
                )}
              >
                Viewer
              </button>
            </div>

            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0"
            >
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>{authUser ? 'Akun Google' : 'Masuk / Akun'}</span>
            </Link>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-[1360px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-slate-900/45"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-2xl flex flex-col"
            >
              <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <span className="font-bold text-sm text-slate-900">Grad School PM</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu navigasi"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {renderNavList(() => setMobileMenuOpen(false))}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Compact Bottom Nav (h-14 -> 56px; total fixed with header = 112px < 15% of 844px) */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="lg:hidden fixed bottom-0 inset-x-0 z-20 h-14 bg-white border-t border-slate-200 grid grid-cols-5"
      >
        {[
          { label: 'Ringkas', href: '/', icon: LayoutDashboard },
          { label: 'Program', href: '/programs', icon: GraduationCap },
          { label: isOwner ? 'Kanban' : 'Kalender', href: isOwner ? '/tasks/board' : '/calendar', icon: isOwner ? Kanban : CalendarDays },
          { label: isOwner ? 'Belajar' : 'Keluarga', href: isOwner ? '/prep' : '/family', icon: isOwner ? BookOpen : HeartHandshake },
        ].map((item) => {
          const Icon = item.icon;
          const active = isActiveHref(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium',
                active ? 'text-indigo-600' : 'text-slate-500',
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500"
        >
          <Menu className="w-4 h-4" />
          <span>Lainnya</span>
        </button>
      </nav>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: { id: string; title: string; tone: 'success' | 'info' | 'warning' | 'error' }[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-16 lg:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] sm:w-auto">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            'flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg bg-white',
            toast.tone === 'success' && 'border-emerald-200 text-emerald-900',
            toast.tone === 'info' && 'border-indigo-200 text-indigo-900',
            toast.tone === 'warning' && 'border-amber-200 text-amber-900',
            toast.tone === 'error' && 'border-rose-200 text-rose-900',
          )}
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 opacity-80" />
            <span>{toast.title}</span>
          </span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Tutup notifikasi"
            className="text-slate-400 hover:text-slate-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
