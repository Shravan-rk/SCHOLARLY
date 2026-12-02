import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { cn } from './ui';

export default function Logo({ className, light = false, hideText = false }) {
  return (
    <Link to="/" className={cn('group inline-flex items-center gap-2.5', className)} aria-label="SCHOLARLY home">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-soft transition group-hover:scale-105">
        <GraduationCap className="h-6 w-6" />
        <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/30" />
      </span>
      {!hideText && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-xl font-extrabold tracking-tight',
              light ? 'text-white' : 'text-ink-900'
            )}
          >
            SCHOLARLY
          </span>
          <span className={cn('mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em]', light ? 'text-white/70' : 'text-brand-500')}>
            Find · Check · Apply
          </span>
        </span>
      )}
    </Link>
  );
}
