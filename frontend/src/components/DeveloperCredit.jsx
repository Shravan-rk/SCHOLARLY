import { cn } from './ui';

export default function DeveloperCredit({ className = '' }) {
  const year = new Date().getFullYear();

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-between gap-2 text-center text-[11px] tracking-wide text-white/50 sm:flex-row sm:gap-6 sm:text-left sm:text-xs',
        className,
      )}
    >
      <p className="font-display">
        © {year} Karnataka Scheme Checker · VTU 2025 Scheme · Problem Statement #46
      </p>
      <p className="font-display font-medium text-white/65">
        Designed &amp; Developed by{' '}
        <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-sky-400 bg-clip-text font-bold text-transparent">
          shravan_r_k_
        </span>
      </p>
    </div>
  );
}
