/**
 * Shared UI components for Siddhi
 */
import React from 'react';
const { useCallback, useEffect, useId, useRef } = React;
import type { ElementType } from 'react';
import { Loader2, Inbox, AlertCircle, X } from 'lucide-react';
import { RATING_LABELS } from '../../lib/utils';

// --- Button ---
type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'inverse' | 'inverse-outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-plum-mid text-white hover:bg-maroon active:scale-[0.98] border-transparent rounded-xl',
  secondary:
    'bg-accent-soft text-deep-blue hover:bg-sky-blue/20 active:scale-[0.98] border border-sky-blue/30 rounded-xl',
  outline:
    'bg-white text-maroon border border-maroon/40 hover:bg-maroon-soft hover:border-maroon active:scale-[0.98] rounded-xl',
  ghost:
    'bg-transparent text-deep-blue hover:bg-accent-soft active:scale-[0.98] border-transparent rounded-xl',
  inverse:
    'bg-white text-maroon border border-transparent hover:bg-blush-mist active:scale-[0.98]',
  'inverse-outline':
    'bg-white/10 text-white border border-white/50 hover:bg-white/20 hover:border-white active:scale-[0.98]',
  danger:
    'bg-bad text-white hover:bg-bad/90 active:scale-[0.98] border-transparent rounded-xl',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 py-2.5 text-xs',
  md: 'min-h-11 px-6 py-3 text-sm',
  lg: 'min-h-12 px-7 py-3.5 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        siddhi-action inline-flex h-auto min-h-10 w-auto max-w-full min-w-0 flex-nowrap items-center justify-center gap-2 whitespace-normal break-words rounded-xl px-5 py-2.5 font-medium text-center leading-snug [&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0
        transition-colors duration-150 focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-burnt-amber focus-visible:ring-offset-1
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variantClasses[variant]} ${sizeClasses[size]} ${className}
      `}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 size={14} className="shrink-0 animate-spin" aria-hidden="true" />}
      <span className="inline-flex min-w-0 max-w-full items-center justify-center gap-2 break-words [&>svg]:shrink-0">{children}</span>
    </button>
  );
}

// --- Card ---
interface CardProps {
  children: React.ReactNode;
  className?: string;
  as?: ElementType;
}

export function Card({ children, className = '', as: Tag = 'div' }: CardProps) {
  return (
    <Tag className={`siddhi-surface bg-white border border-mist-gray rounded-md p-6 transition-colors duration-200 ${className}`}>
      {children}
    </Tag>
  );
}

// --- StatusBadge ---
const STATUS_COLORS: Record<string, string> = {
  active: 'bg-[#f1eaed] text-[#651a39] border border-[#d1c7cb]',
  approved: 'bg-[#f1eaed] text-[#651a39] border border-[#d1c7cb]',
  draft: 'bg-[#f1eaed] text-muted-text border border-mist-gray',
  in_review: 'bg-accent-soft text-deep-blue border border-[#d1c7cb]',
  archived: 'bg-[#f1eaed] text-muted-text border border-mist-gray',
  not_started: 'bg-[#f1eaed] text-muted-text border border-mist-gray',
  in_progress: 'bg-accent-soft text-deep-blue border border-[#d1c7cb]',
  achieved: 'bg-[#f1eaed] text-[#651a39] border border-[#d1c7cb]',
  not_achieved: 'bg-[#ffe8db] text-[#a32138] border border-[#edb5a9]',
  on_hold: 'bg-[#ffe8db] text-[#8c3527] border border-[#eac3b6]',
  scheduled: 'bg-accent-soft text-deep-blue border border-[#d1c7cb]',
  revision_required: 'bg-[#ffe8db] text-[#a32138] border border-[#edb5a9]',
  pending: 'bg-[#ffe8db] text-[#8c3527] border border-[#eac3b6]',
  rejected: 'bg-[#ffe8db] text-[#a32138] border border-[#edb5a9]',
  acknowledged: 'bg-[#f1eaed] text-[#651a39] border border-[#d1c7cb]',
  present: 'bg-[#f1eaed] text-[#651a39] border border-[#d1c7cb]',
  absent: 'bg-[#ffe8db] text-[#a32138] border border-[#edb5a9]',
  leave: 'bg-[#ffe8db] text-[#8c3527] border border-[#eac3b6]',
  other: 'bg-[#f1eaed] text-muted-text border border-mist-gray',
};

export function StatusBadge({ status }: { status: string }) {
  const color = STATUS_COLORS[status] || 'bg-[#f1eaed] text-muted-text border border-mist-gray';
  const label = status.replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide ${color}`}
    >
      • {label}
    </span>
  );
}

// --- EmptyState ---
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="siddhi-empty flex flex-col items-center justify-center py-12 px-4 text-center">
      <Inbox size={26} strokeWidth={1.5} className="mb-3 text-muted-text" aria-hidden="true" />
      <p className="text-lg font-semibold text-ink mb-1">{title}</p>
      {description && (
        <p className="text-sm text-muted-text max-w-sm mb-4">{description}</p>
      )}
      {action}
    </div>
  );
}

// --- LoadingState ---
export function LoadingState({ message = 'Loading…' }: { message?: string }) {
  return (
    <div className="siddhi-loading flex items-center justify-center py-12" role="status" aria-live="polite">
      <Loader2 size={20} className="animate-spin text-burnt-amber mr-2" aria-hidden="true" />
      <span className="text-sm text-slate-gray">{message}</span>
    </div>
  );
}

// --- ErrorState ---
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="siddhi-error flex flex-col items-center justify-center py-12 px-4 text-center" role="alert">
      <AlertCircle size={24} strokeWidth={1.5} className="text-error-text mb-3" aria-hidden="true" />
      <p className="text-sm text-error-text mb-3">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

// --- PageHeader ---
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="siddhi-page-heading flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-normal text-ink-black tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-gray mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

// --- DataTable ---
interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({ columns, data, keyExtractor, onRowClick }: DataTableProps<T>) {
  return (
    <div className="siddhi-table overflow-x-auto rounded-md border border-mist-gray bg-white" tabIndex={0} role="region" aria-label="Scrollable data table">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-maroon/20 bg-maroon">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`px-4 py-3 text-left text-xs font-semibold text-white uppercase tracking-wide ${col.className || ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              className={`border-b border-mist-gray/70 last:border-0 even:bg-zebra-blue hover:bg-accent-soft/75 transition-colors duration-150 ${onRowClick ? 'cursor-pointer' : ''}`}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={onRowClick ? event => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onRowClick(row); } } : undefined}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3 text-ink-black ${col.className || ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Modal / Dialog ---
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}

export function Modal({ open, onClose, title, children, footer, maxWidth = 'max-w-lg' }: ModalProps) {
  const modalId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const close = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.state?.__siddhiModal === modalId) window.history.back();
    else onCloseRef.current();
  }, [modalId]);

  useEffect(() => {
    if (!open) return;
    window.history.pushState({ ...(window.history.state ?? {}), __siddhiModal: modalId }, '', window.location.href);
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    const focusable = () => Array.from(panel?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]') ?? []).filter(el => el.getClientRects().length > 0);
    const focusFrame = window.requestAnimationFrame(() => { (panel?.querySelector<HTMLElement>("input:not([disabled]), textarea:not([disabled]), select:not([disabled])") ?? focusable()[0] ?? panel)?.focus(); });
    const handlePopState = () => onCloseRef.current();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key === 'Tab') {
        const items = focusable(); const first = items[0]; const last = items[items.length - 1];
        if (!first) { event.preventDefault(); panel?.focus(); }
        else if (event.shiftKey && (document.activeElement === first || !panel?.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !panel?.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
      if (window.history.state?.__siddhiModal === modalId) window.history.back();
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(focusFrame);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open, modalId, close]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/45 backdrop-blur-[2px] animate-backdrop-in"
      onClick={(e) => e.target === e.currentTarget && close()}
      role="dialog"
      aria-modal="true"
      aria-labelledby={modalId+"-title"}
    >
      <div ref={panelRef} tabIndex={-1} className={`siddhi-dialog-panel bg-white rounded-xl border border-mist-gray shadow-xl w-full ${maxWidth} max-h-[90dvh] flex flex-col animate-modal-in overflow-hidden`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-mist-gray bg-zebra-blue/60">
          <h2 id={modalId+"-title"} className="text-lg font-medium text-maroon">
            {title}
          </h2>
          <button
            onClick={close}
            aria-label="Close dialog"
            className="siddhi-icon-button text-slate-gray hover:text-maroon transition-colors"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-2 px-6 py-4 border-t border-mist-gray bg-zebra-blue/40">{footer}</div>
        )}
      </div>
    </div>
  );
}

// --- Form Field ---
interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function Field({ label, htmlFor, error, hint, required, children }: FieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-gray">
        {label}
        {required && <span className="text-error-text ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted-text">{hint}</p>}
      {error && (
        <p className="text-xs text-error-text" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({
  className = '',
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: boolean }) {
  return (
    <input
      className={`w-full px-3 py-2 text-sm border rounded-lg bg-white text-ink-black
        placeholder:text-muted-text focus:ring-2 focus:ring-deep-violet/30
        ${error ? 'border-burgundy' : 'border-pale-sage'} ${className}`}
      {...props}
    />
  );
}

export function Textarea({
  className = '',
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }) {
  return (
    <textarea
      className={`w-full px-3 py-2 text-sm border rounded-lg bg-white text-ink-black
        placeholder:text-muted-text focus:ring-2 focus:ring-deep-violet/30
        resize-y min-h-20
        ${error ? 'border-burgundy' : 'border-pale-sage'} ${className}`}
      {...props}
    />
  );
}

export function Select({
  className = '',
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }) {
  return (
    <select
      className={`w-full px-3 py-2 text-sm border rounded-lg bg-white text-ink-black
        focus:outline-none focus:ring-2 focus:ring-deep-violet/30
        ${error ? 'border-burgundy' : 'border-pale-sage'} ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

// --- RatingScale ---
export function RatingScale() {
  return (
    <div className="rounded-lg border border-bone p-3 bg-bone/30">
      <p className="text-xs font-medium text-slate-gray mb-2 uppercase tracking-wide">Performance Scale</p>
      <div className="space-y-1">
        {Object.entries(RATING_LABELS).map(([val, label]) => (
          <div key={val} className="flex items-center gap-2 text-xs">
            <span className="w-5 h-5 rounded-full bg-burnt-amber text-white flex items-center justify-center font-medium flex-shrink-0 text-xs">
              {val}
            </span>
            <span className="text-slate-gray">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Avatar ---
export function Avatar({
  name,
  imageUrl,
  size = 'md',
}: {
  name: string;
  imageUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}) {
  const sizeMap = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-14 h-14 text-base', xl: 'w-20 h-20 text-xl', '2xl': 'h-36 w-36 text-4xl' };
  const cls = sizeMap[size];
  const ini = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className={`${cls} rounded-full object-cover border-2 border-white`}
      />
    );
  }

  return (
    <div
      className={`${cls} rounded-full bg-accent-soft flex items-center justify-center font-semibold text-maroon border-2 border-maroon/15 flex-shrink-0`}
      aria-label={name}
    >
      {ini}
    </div>
  );
}

// --- ConfirmDialog ---
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'danger',
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  variant?: ButtonVariant;
  loading?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-gray">{message}</p>
    </Modal>
  );
}

export function LearningSummary({ summary }: { summary: { total_students: number; active_plans: number; total_goals: number; achieved_goals: number } }) {
  const metrics = [
    ['Students', summary.total_students], ['Active IEPs', summary.active_plans],
    ['Learning goals', summary.total_goals], ['Goals achieved', summary.achieved_goals],
  ] as const;
  const percent = summary.total_goals > 0 ? Math.round(100 * summary.achieved_goals / summary.total_goals) : null;
  return <section className="siddhi-learning-summary" aria-label="Learning overview">
    <dl className="siddhi-metric-strip">{metrics.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value.toLocaleString('en-IN')}</dd></div>)}</dl>
    <div className="siddhi-attainment">
      <div><h2>Goal attainment</h2><p>{summary.achieved_goals} of {summary.total_goals} goals achieved</p></div>
      {percent !== null ? <div className="siddhi-attainment-chart"><progress aria-label="Goal attainment" value={Math.min(summary.achieved_goals, summary.total_goals)} max={summary.total_goals}/><span>{percent}%</span></div> : <p>No goals recorded yet</p>}
    </div>
  </section>;
}
