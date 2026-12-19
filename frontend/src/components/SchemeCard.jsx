import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Bookmark, BookmarkCheck, Building2, Landmark, Layers, ShieldQuestion,
} from 'lucide-react';
import { Badge, Card, cn } from './ui';
import { STATUS_META } from '../services/catalog';
import { isCompared, toggleCompare } from '../services/compare';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../context/LanguageContext';

export default function SchemeCard({ scheme, saved = false, onToggleSave, status, className }) {
  const [compared, setCompared] = useState(() => isCompared('scheme', scheme.id));
  const toast = useToast();
  const { t } = useI18n();
  const meta = status ? STATUS_META[status] : null;

  const handleCompare = () => {
    const outcome = toggleCompare({
      type: 'scheme',
      id: scheme.id,
      name: scheme.name,
      department: scheme.department,
      category: scheme.category,
      benefit: scheme.benefits,
      officialUrl: scheme.officialUrl,
      eligibilitySummary: scheme.eligibilitySummary,
    });
    if (!outcome.ok) {
      toast.error(outcome.message || 'Could not update comparison.');
      return;
    }
    setCompared(outcome.added);
    toast.success(outcome.added ? 'Added to comparison.' : 'Removed from comparison.');
  };

  return (
    <Card hover className={cn('flex h-full flex-col p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-brand-600 text-white shadow-soft">
          <Landmark className="h-6 w-6" />
        </span>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Badge variant="info">{scheme.scope}</Badge>
          {meta ? (
            <Badge className={meta.badge}>
              <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} /> {meta.label}
            </Badge>
          ) : (
            <Badge variant="neutral" title="Demonstration data — verify on the official portal">
              <ShieldQuestion className="h-3 w-3" /> {t('common.demo')}
            </Badge>
          )}
          {onToggleSave && (
            <button
              onClick={() => onToggleSave(scheme)}
              className={cn(
                'rounded-full p-1.5 transition',
                saved ? 'bg-brand-100 text-brand-700' : 'text-ink-400 hover:bg-brand-50 hover:text-brand-600'
              )}
              aria-label={saved ? 'Remove from saved' : 'Save scheme'}
              title={saved ? 'Saved' : 'Save'}
            >
              {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            </button>
          )}
          <button
            onClick={handleCompare}
            className={cn(
              'rounded-full p-1.5 transition',
              compared ? 'bg-brand-100 text-brand-700' : 'text-ink-400 hover:bg-brand-50 hover:text-brand-600'
            )}
            aria-label={t('cta.compare')}
            title={compared ? 'Added to comparison' : t('cta.compare')}
          >
            <Layers className="h-4 w-4" />
          </button>
        </div>
      </div>

      <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink-900">
        <Link to={`/schemes/${scheme.id}`} className="transition hover:text-brand-700">
          {scheme.name}
        </Link>
      </h3>
      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-ink-500">
        <Building2 className="h-3.5 w-3.5" /> {scheme.department}
      </p>

      <span className="mt-3 inline-flex w-fit items-center rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-sky-700">
        {scheme.category}
      </span>

      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-600">{scheme.description}</p>

      <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50/60 px-3.5 py-2.5">
        <p className="text-[10px] font-bold uppercase tracking-wider text-sky-500">Key benefit</p>
        <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-ink-800">{scheme.benefits || 'See official portal'}</p>
      </div>

      <div className="mt-auto pt-4">
        <Link
          to={`/schemes/${scheme.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 transition hover:gap-2.5"
        >
          View details <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </Card>
  );
}
