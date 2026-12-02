import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, BookmarkCheck, Building2, GraduationCap, IndianRupee, ShieldQuestion } from 'lucide-react';
import { Badge, Card, cn } from './ui';
import { STATUS_META, formatINR } from '../lib/constants';

export default function ScholarshipCard({ scholarship, saved = false, onToggleSave, status, className }) {
  const meta = status ? STATUS_META[status] : null;
  const levels = scholarship.educationLevels || [];

  return (
    <Card hover className={cn('flex h-full flex-col p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-soft">
          <GraduationCap className="h-6 w-6" />
        </span>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Badge variant={scholarship.scope === 'Karnataka' ? 'purple' : 'brand'}>{scholarship.scope}</Badge>
          {meta ? (
            <Badge className={meta.badge}>
              <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} /> {meta.label}
            </Badge>
          ) : (
            <Badge variant="neutral" title="Demonstration data — verify on the official portal">
              <ShieldQuestion className="h-3 w-3" /> Demo data
            </Badge>
          )}
          {onToggleSave && (
            <button
              onClick={() => onToggleSave(scholarship)}
              className={cn(
                'rounded-full p-1.5 transition',
                saved ? 'bg-brand-100 text-brand-700' : 'text-ink-400 hover:bg-brand-50 hover:text-brand-600'
              )}
              aria-label={saved ? 'Remove from saved' : 'Save scholarship'}
              title={saved ? 'Saved' : 'Save'}
            >
              {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>

      <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink-900">
        <Link to={`/scholarships/${scholarship.id}`} className="transition hover:text-brand-700">
          {scholarship.name}
        </Link>
      </h3>
      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-ink-500">
        <Building2 className="h-3.5 w-3.5" /> {scholarship.department}
      </p>

      <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/60 px-3.5 py-2.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-500">Scholarship amount</p>
        <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-ink-800">
          <IndianRupee className="h-4 w-4 text-brand-600" />
          {scholarship.amount || 'See official portal'}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {levels.slice(0, 3).map((level) => (
          <span key={level} className="chip">{level}</span>
        ))}
        {levels.length > 3 && <span className="chip">+{levels.length - 3}</span>}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-ink-500">
        <span>Income limit: <strong className="font-semibold text-ink-700">{scholarship.maxIncome ? formatINR(scholarship.maxIncome) : 'As per norms'}</strong></span>
        {scholarship.closeDate ? (
          <span className="font-semibold text-brand-700">{scholarship.closeDate}</span>
        ) : (
          <span className="italic text-ink-400">Dates on portal</span>
        )}
      </div>

      <div className="mt-auto pt-4">
        <Link
          to={`/scholarships/${scholarship.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:gap-2.5"
        >
          View details <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </Card>
  );
}
