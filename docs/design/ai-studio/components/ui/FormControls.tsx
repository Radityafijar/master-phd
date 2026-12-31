'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* -------------------------------------------------------------------------- */
/*  Shared Field Wrapper                                                      */
/* -------------------------------------------------------------------------- */
export interface FieldWrapperProps {
  label?: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

export function FieldWrapper({
  label,
  htmlFor,
  required,
  hint,
  error,
  className,
  children,
}: FieldWrapperProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-xs font-semibold text-slate-700 tracking-tight"
        >
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-rose-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  1. ThemedInput (text, search, email, password, url, number with stepper)  */
/* -------------------------------------------------------------------------- */
export interface ThemedInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  onClear?: () => void;
  wrapperClassName?: string;
  stepAmount?: number;
}

export function ThemedInput({
  label,
  hint,
  error,
  leftIcon,
  onClear,
  wrapperClassName,
  className,
  type = 'text',
  id,
  required,
  disabled,
  value,
  onChange,
  min,
  max,
  step,
  stepAmount,
  ...rest
}: ThemedInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [showPassword, setShowPassword] = useState(false);

  const isSearch = type === 'search';
  const isPassword = type === 'password';
  const isNumber = type === 'number';
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const adjustNumber = (delta: number) => {
    if (disabled || !onChange) return;
    const current = Number(value ?? 0);
    const inc = stepAmount ?? (typeof step === 'number' ? step : Number(step) || 1);
    let next = Number((current + delta * inc).toFixed(4));
    if (min !== undefined && next < Number(min)) next = Number(min);
    if (max !== undefined && next > Number(max)) next = Number(max);
    const syntheticEvent = {
      target: { value: String(next) },
      currentTarget: { value: String(next) },
    } as React.ChangeEvent<HTMLInputElement>;
    onChange(syntheticEvent);
  };

  return (
    <FieldWrapper
      label={label}
      htmlFor={inputId}
      required={required}
      hint={hint}
      error={error}
      className={wrapperClassName}
    >
      <div
        className={cn(
          'relative flex items-center rounded-lg border bg-white transition-all duration-150',
          error
            ? 'border-rose-300 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-500/20'
            : 'border-slate-200 hover:border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15',
          disabled && 'bg-slate-50 opacity-70 cursor-not-allowed',
        )}
      >
        {(leftIcon || isSearch) && (
          <span className="pl-3 text-slate-400 shrink-0 pointer-events-none">
            {leftIcon ?? <Search className="w-4 h-4" />}
          </span>
        )}
        <input
          id={inputId}
          type={resolvedType}
          required={required}
          disabled={disabled}
          value={value}
          onChange={onChange}
          min={min}
          max={max}
          step={step}
          className={cn(
            'w-full h-10 bg-transparent px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed',
            (leftIcon || isSearch) && 'pl-2.5',
            isNumber && 'font-mono tabular-nums',
            className,
          )}
          {...rest}
        />
        {isSearch && value && onClear && !disabled && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Hapus pencarian"
            className="pr-2.5 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            className="pr-3 text-slate-400 hover:text-indigo-600 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}
        {isNumber && !disabled && (
          <div className="flex items-center border-l border-slate-200 divide-x divide-slate-200 h-10 shrink-0">
            <button
              type="button"
              onClick={() => adjustNumber(-1)}
              aria-label={`Kurangi ${label ?? 'nilai'}`}
              className="h-full px-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50 transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => adjustNumber(1)}
              aria-label={`Tambah ${label ?? 'nilai'}`}
              className="h-full px-2.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-r-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. ThemedTextarea                                                         */
/* -------------------------------------------------------------------------- */
export interface ThemedTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
}

export function ThemedTextarea({
  label,
  hint,
  error,
  wrapperClassName,
  className,
  id,
  required,
  disabled,
  rows = 3,
  ...rest
}: ThemedTextareaProps) {
  const autoId = useId();
  const textareaId = id ?? autoId;
  return (
    <FieldWrapper
      label={label}
      htmlFor={textareaId}
      required={required}
      hint={hint}
      error={error}
      className={wrapperClassName}
    >
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        disabled={disabled}
        className={cn(
          'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-150 focus:outline-none',
          error
            ? 'border-rose-300 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20'
            : 'border-slate-200 hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15',
          disabled && 'bg-slate-50 opacity-70 cursor-not-allowed',
          className,
        )}
        {...rest}
      />
    </FieldWrapper>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. ThemedSelect (Custom Styled Popover Select — Zero Native OS Dropdown)  */
/* -------------------------------------------------------------------------- */
export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface ThemedSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  ariaLabel?: string;
}

export function ThemedSelect({
  label,
  value,
  onChange,
  options,
  placeholder = 'Pilih opsi...',
  disabled = false,
  required = false,
  error,
  hint,
  className,
  ariaLabel,
}: ThemedSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerId = useId();

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open && activeIndex >= 0 && options[activeIndex]) {
        onChange(options[activeIndex].value);
        setOpen(false);
      } else {
        setOpen((prev) => !prev);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open) {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    }
  };

  return (
    <FieldWrapper
      label={label}
      htmlFor={triggerId}
      required={required}
      hint={hint}
      error={error}
      className={className}
    >
      <div ref={containerRef} className="relative">
        <button
          id={triggerId}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={ariaLabel ?? label ?? placeholder}
          disabled={disabled}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          onKeyDown={handleKeyDown}
          className={cn(
            'w-full h-10 flex items-center justify-between gap-2 rounded-lg border bg-white px-3 text-sm text-left transition-all duration-150 focus:outline-none',
            error
              ? 'border-rose-300 focus-visible:ring-2 focus-visible:ring-rose-500/20'
              : open
                ? 'border-indigo-500 ring-2 ring-indigo-500/15'
                : 'border-slate-200 hover:border-slate-300 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/15',
            disabled && 'bg-slate-50 opacity-70 cursor-not-allowed',
          )}
        >
          <span className={cn('truncate', selected ? 'text-slate-900 font-medium' : 'text-slate-400')}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown
            className={cn(
              'w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150',
              open && 'rotate-180 text-indigo-600',
            )}
          />
        </button>

        {open && (
          <div
            role="listbox"
            className="absolute z-50 mt-1.5 w-full min-w-[180px] max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === activeIndex;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    'w-full flex items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                    isSelected
                      ? 'bg-indigo-50 text-indigo-900 font-semibold'
                      : isHighlighted
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-700 hover:bg-slate-50',
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate">{opt.label}</div>
                    {opt.description && (
                      <div className="text-xs text-slate-500 truncate mt-0.5">{opt.description}</div>
                    )}
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. ThemedDatePicker (Custom Calendar Popover — Zero Native Date Input)    */
/* -------------------------------------------------------------------------- */
const ID_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const ID_WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function parseIsoDate(iso: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) };
}

function formatIsoDate(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

export interface ThemedDatePickerProps {
  label?: string;
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
}

export function ThemedDatePicker({
  label,
  value,
  onChange,
  placeholder = 'Pilih tanggal (WIB)',
  disabled = false,
  required = false,
  error,
  hint,
  className,
}: ThemedDatePickerProps) {
  const parsed = parseIsoDate(value);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed?.year ?? 2027);
  const [viewMonth, setViewMonth] = useState(parsed?.month ?? 0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerId = useId();

  useEffect(() => {
    const p = parseIsoDate(value);
    if (p) {
      setViewYear(p.year);
      setViewMonth(p.month);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const displayLabel = parsed
    ? `${parsed.day} ${ID_MONTHS[parsed.month].slice(0, 3)} ${parsed.year}`
    : '';

  return (
    <FieldWrapper
      label={label}
      htmlFor={triggerId}
      required={required}
      hint={hint}
      error={error}
      className={className}
    >
      <div ref={containerRef} className="relative">
        <button
          id={triggerId}
          type="button"
          disabled={disabled}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          aria-label={label ?? placeholder}
          aria-expanded={open}
          className={cn(
            'w-full h-10 flex items-center justify-between gap-2 rounded-lg border bg-white px-3 text-sm transition-all duration-150 focus:outline-none',
            error
              ? 'border-rose-300 focus-visible:ring-2 focus-visible:ring-rose-500/20'
              : open
                ? 'border-indigo-500 ring-2 ring-indigo-500/15'
                : 'border-slate-200 hover:border-slate-300 focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/15',
            disabled && 'bg-slate-50 opacity-70 cursor-not-allowed',
          )}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
            <span
              className={cn(
                'truncate font-mono tabular-nums text-[13px]',
                displayLabel ? 'text-slate-900 font-medium' : 'text-slate-400 font-sans',
              )}
            >
              {displayLabel || placeholder}
            </span>
          </span>
          {value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Hapus tanggal"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
        </button>

        {open && (
          <div className="absolute z-50 mt-1.5 w-[288px] rounded-xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10">
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Bulan sebelumnya"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="text-sm font-semibold text-slate-900">
                {ID_MONTHS[viewMonth]} <span className="font-mono tabular-nums">{viewYear}</span>
              </div>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Bulan berikutnya"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-1">
              {ID_WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="text-center text-[11px] font-semibold text-slate-400 py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((day, idx) => {
                if (day === null) {
                  return <div key={`empty-${idx}`} className="h-8" />;
                }
                const cellIso = formatIsoDate(viewYear, viewMonth, day);
                const isSelected = cellIso === value;
                return (
                  <button
                    key={cellIso}
                    type="button"
                    onClick={() => {
                      onChange(cellIso);
                      setOpen(false);
                    }}
                    className={cn(
                      'h-8 w-full rounded-lg text-xs font-mono tabular-nums transition-colors',
                      isSelected
                        ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                        : 'text-slate-700 hover:bg-indigo-50 hover:text-indigo-700',
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  const now = new Date();
                  onChange(formatIsoDate(now.getFullYear(), now.getMonth(), now.getDate()));
                  setOpen(false);
                }}
                className="font-medium text-indigo-600 hover:text-indigo-700"
              >
                Hari ini (WIB)
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-slate-500 hover:text-slate-700"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. ThemedCheckbox (Custom Indigo Checkbox — Zero Native Browser Box)      */
/* -------------------------------------------------------------------------- */
export interface ThemedCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function ThemedCheckbox({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}: ThemedCheckboxProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        'inline-flex items-start gap-2.5 select-none',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
        className,
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500/30',
          checked
            ? 'border-indigo-600 bg-indigo-600 text-white'
            : 'border-slate-300 bg-white hover:border-indigo-400',
        )}
      >
        {checked && <Check className="w-3 h-3 stroke-[3]" />}
      </span>
      {(label || description) && (
        <span className="leading-snug">
          {label && <span className="block text-sm font-medium text-slate-800">{label}</span>}
          {description && <span className="block text-xs text-slate-500 mt-0.5">{description}</span>}
        </span>
      )}
    </label>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. ThemedSwitch (Custom Toggle Switch)                                    */
/* -------------------------------------------------------------------------- */
export interface ThemedSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function ThemedSwitch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className,
}: ThemedSwitchProps) {
  const id = useId();
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ?? 'Toggle'}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
          checked ? 'bg-indigo-600' : 'bg-slate-200',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-150',
            checked ? 'translate-x-5' : 'translate-x-0.5',
          )}
        />
      </button>
      {(label || description) && (
        <label
          htmlFor={id}
          className={cn('select-none', disabled ? 'opacity-60' : 'cursor-pointer')}
        >
          {label && <span className="block text-sm font-medium text-slate-800">{label}</span>}
          {description && <span className="block text-xs text-slate-500">{description}</span>}
        </label>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  7. ThemedRadioGroup (Custom Segmented Radio Cards)                        */
/* -------------------------------------------------------------------------- */
export interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

export interface ThemedRadioGroupProps {
  label?: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  disabled?: boolean;
  className?: string;
}

export function ThemedRadioGroup({
  label,
  name,
  value,
  onChange,
  options,
  disabled = false,
  className,
}: ThemedRadioGroupProps) {
  return (
    <FieldWrapper label={label} className={className}>
      <div role="radiogroup" aria-label={label ?? name} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {options.map((opt) => {
          const isSelected = opt.value === value;
          return (
            <label
              key={opt.value}
              className={cn(
                'flex items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-all duration-150',
                isSelected
                  ? 'border-indigo-500 bg-indigo-50/50 text-indigo-950'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
                disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
              )}
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={isSelected}
                disabled={disabled}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors',
                  isSelected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 bg-white',
                )}
              >
                {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium leading-tight">{opt.label}</span>
                {opt.description && (
                  <span className="block text-xs text-slate-500 mt-0.5">{opt.description}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </FieldWrapper>
  );
}

/* -------------------------------------------------------------------------- */
/*  8. ThemedSlider (Custom Indigo Range Slider with Tabular Value Readout)   */
/* -------------------------------------------------------------------------- */
export interface ThemedSliderProps {
  label?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  unit?: string;
  disabled?: boolean;
  className?: string;
}

export function ThemedSlider({
  label,
  value,
  min,
  max,
  step = 0.5,
  onChange,
  unit = '',
  disabled = false,
  className,
}: ThemedSliderProps) {
  const id = useId();
  const percent = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between text-xs">
        {label && (
          <label htmlFor={id} className="font-semibold text-slate-700">
            {label}
          </label>
        )}
        <span className="font-mono font-semibold tabular-nums text-indigo-700">
          {value}
          {unit}
        </span>
      </div>
      <div className="relative flex items-center h-6">
        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-100"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 rounded-full border-2 border-indigo-600 bg-white shadow-sm"
          style={{ left: `${percent}%` }}
        />
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}
