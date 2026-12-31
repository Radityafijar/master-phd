'use client';

import React, { useEffect } from 'react';
import { AlertCircle, ExternalLink, Eye, FilterX, RefreshCw, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { confidenceLabel, sanitizeExternalUrl } from '@/lib/domain';
import type { ConfidenceLevel, TierType } from '@/lib/types';

export function TierBadge({ tier }: { tier: TierType }) {
  const styles: Record<TierType, string> = {
    Reach: 'bg-violet-50 text-violet-700 border-violet-200',
    Target: 'bg-blue-50 text-blue-700 border-blue-200',
    Safe: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border whitespace-nowrap shrink-0',
        styles[tier],
      )}
    >
      {tier}
    </span>
  );
}

export function EstimateBadge({ label = 'Estimasi' }: { label?: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap shrink-0">
      {label}
    </span>
  );
}

export function PendingReviewBadge({ label = 'Menunggu Review' }: { label?: string }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200 whitespace-nowrap shrink-0">
      {label}
    </span>
  );
}

export function ConfidenceBadge({ confidence }: { confidence: ConfidenceLevel }) {
  const styles: Record<ConfidenceLevel, string> = {
    HIGH_OFFICIAL: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ESTIMATED_PREVIOUS_CYCLE: 'bg-amber-50 text-amber-800 border-amber-200',
    SECONDARY_VERIFIED: 'bg-blue-50 text-blue-700 border-blue-200',
    NEEDS_VERIFICATION: 'bg-orange-50 text-orange-700 border-orange-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap shrink-0',
        styles[confidence],
      )}
    >
      {confidenceLabel(confidence)}
    </span>
  );
}

export function ExternalLinkSafe({
  url,
  label = 'Sumber resmi',
  className,
}: {
  url: string;
  label?: string;
  className?: string;
}) {
  const safeUrl = sanitizeExternalUrl(url);
  if (!safeUrl) {
    return <span className="text-xs text-slate-400">Tautan belum tersedia</span>;
  }
  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline',
        className,
      )}
    >
      <span className="truncate max-w-[240px]">{label}</span>
      <ExternalLink className="w-3 h-3 shrink-0" />
    </a>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/80">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">{title}</h1>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl">{description}</p>
      </div>
      {actions && <div className="flex items-center gap-2.5 shrink-0 flex-wrap">{actions}</div>}
    </div>
  );
}

export function ViewerReadOnlyNotice({ pageName }: { pageName?: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <Eye className="w-4 h-4 text-indigo-600 shrink-0" />
      <span>
        Mode <strong>Viewer (Hanya Baca)</strong> aktif
        {pageName ? ` di halaman ${pageName}` : ''}. Seluruh tombol tambah, ubah, dan hapus disembunyikan.
      </span>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 mb-3">
        <FilterX className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse" aria-label="Memuat data">
      <div className="h-8 w-56 rounded-lg bg-slate-200/80" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-slate-200/70" />
        ))}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-10 rounded-lg bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
    >
      <div className="flex items-center gap-2.5">
        <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Coba Lagi
        </button>
      )}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          'w-full rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col',
          maxWidth,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">{title}</h2>
            {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
