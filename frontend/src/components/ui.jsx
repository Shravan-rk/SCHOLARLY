import { useEffect, useId } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react';

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

const BUTTON_VARIANTS = {
  primary:
    'bg-brand-gradient text-white shadow-soft hover:shadow-glow hover:brightness-105 focus-visible:ring-brand-300',
  secondary:
    'border border-brand-200 bg-white text-brand-700 hover:border-brand-400 hover:bg-brand-50 focus-visible:ring-brand-300',
  subtle: 'bg-brand-100 text-brand-700 hover:bg-brand-200 focus-visible:ring-brand-300',
  ghost: 'text-ink-700 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-brand-300',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-300',
  outline:
    'border border-white/60 bg-white/20 text-white backdrop-blur hover:bg-white/30 focus-visible:ring-white/50',
};

const BUTTON_SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

export function buttonClasses(variant = 'primary', size = 'md', className = '') {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60',
    BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
    BUTTON_SIZES[size] || BUTTON_SIZES.md,
    className
  );
}

export function Button({ variant = 'primary', size = 'md', className, loading, children, ...props }) {
  return (
    <button
      className={buttonClasses(variant, size, className)}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Spinner({ className = 'h-6 w-6' }) {
  return <Loader2 className={cn('animate-spin text-brand-500', className)} />;
}

export function Card({ className, children, hover = false, ...props }) {
  return (
    <div
      className={cn('glass rounded-3xl', hover && 'card-hover', className)}
      {...props}
    >
      {children}
    </div>
  );
}

const BADGE_VARIANTS = {
  brand: 'border-brand-200 bg-brand-50 text-brand-700',
  neutral: 'border-slate-200 bg-slate-50 text-slate-600',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-200 bg-amber-50 text-amber-700',
  danger: 'border-rose-200 bg-rose-50 text-rose-700',
  info: 'border-sky-200 bg-sky-50 text-sky-700',
  purple: 'border-purple-200 bg-purple-50 text-purple-700',
};

export function Badge({ variant = 'brand', className, children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.brand,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function Input({ label, error, hint, className, id, ...props }) {
  const autoId = useId();
  const inputId = id || autoId;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
          {props.required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={cn('input-base', error && 'border-rose-300 focus:border-rose-400 focus:ring-rose-100')}
        aria-invalid={!!error}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function Select({ label, error, hint, className, id, options = [], children, ...props }) {
  const autoId = useId();
  const selectId = id || autoId;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={selectId} className="label-base">
          {label}
          {props.required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={cn('input-base appearance-none bg-[length:16px] pr-10', error && 'border-rose-300')}
        aria-invalid={!!error}
        {...props}
      >
        {children ||
          options.map((opt) => {
            const value = typeof opt === 'string' ? opt : opt.value;
            const label = typeof opt === 'string' ? opt : opt.label;
            return (
              <option key={value} value={value}>
                {label}
              </option>
            );
          })}
      </select>
      {hint && !error && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, hint, className, id, ...props }) {
  const autoId = useId();
  const areaId = id || autoId;
  return (
    <div className={className}>
      {label && (
        <label htmlFor={areaId} className="label-base">
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        className={cn('input-base min-h-[110px] resize-y', error && 'border-rose-300')}
        aria-invalid={!!error}
        {...props}
      />
      {hint && !error && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
      {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, center = false, className }) {
  return (
    <div className={cn('max-w-2xl', center && 'mx-auto text-center', className)}>
      {eyebrow && (
        <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl font-bold leading-tight text-ink-900 sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-base leading-relaxed text-ink-600">{subtitle}</p>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-200 bg-white/60 px-6 py-16 text-center">
      {Icon && (
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
          <Icon className="h-7 w-7" />
        </span>
      )}
      <h3 className="font-display text-lg font-semibold text-ink-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Alert({ variant = 'info', title, children, className }) {
  const styles = {
    info: 'border-sky-200 bg-sky-50/80 text-sky-900',
    warning: 'border-amber-200 bg-amber-50/80 text-amber-900',
    success: 'border-emerald-200 bg-emerald-50/80 text-emerald-900',
    danger: 'border-rose-200 bg-rose-50/80 text-rose-900',
  };
  const icons = { info: Info, warning: AlertCircle, success: CheckCircle2, danger: AlertCircle };
  const Icon = icons[variant] || Info;
  return (
    <div className={cn('flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm', styles[variant], className)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        <div className={cn(title && 'mt-0.5', 'leading-relaxed')}>{children}</div>
      </div>
    </div>
  );
}

export function ProgressBar({ value = 0, className, barClassName }) {
  return (
    <div className={cn('h-2.5 w-full overflow-hidden rounded-full bg-brand-100', className)}>
      <div
        className={cn('h-full rounded-full bg-brand-gradient transition-all duration-700', barClassName)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function ProgressRing({ value = 0, size = 96, stroke = 9 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="#ebe7ff" strokeWidth={stroke} fill="none" />
        <defs>
          <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6a2ef5" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#ringGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000"
        />
      </svg>
      <span className="absolute font-display text-lg font-bold text-ink-900">{Math.round(value)}%</span>
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = original;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center p-3 sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className={cn(
              'relative z-10 max-h-[90vh] w-full overflow-y-auto rounded-3xl border border-white/70 bg-white p-5 shadow-card sm:p-7',
              wide ? 'max-w-3xl' : 'max-w-lg'
            )}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              {title && <h3 className="font-display text-xl font-bold text-ink-900">{title}</h3>}
              <button
                onClick={onClose}
                className="rounded-full p-2 text-ink-500 transition hover:bg-brand-50 hover:text-brand-700"
                aria-label="Close dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
