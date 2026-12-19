import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark, BookmarkCheck, Building2, CheckCircle2, ChevronDown, ExternalLink,
  FileText, GraduationCap, HelpCircle, Landmark, Layers, XCircle,
} from 'lucide-react';
import { Badge, Card, cn } from './ui';
import { STATUS_META } from '../services/catalog';
import { isCompared, toggleCompare } from '../services/compare';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../context/LanguageContext';

const CONDITION_ICON = {
  pass: { Icon: CheckCircle2, className: 'text-emerald-500' },
  fail: { Icon: XCircle, className: 'text-rose-500' },
  unknown: { Icon: HelpCircle, className: 'text-amber-500' },
};

export default function MatchCard({ result, saved = false, onToggleSave }) {
  const [expanded, setExpanded] = useState(false);
  const [compared, setCompared] = useState(() => isCompared(result.type, result.entity?.id));
  const toast = useToast();
  const { t } = useI18n();
  const { type, entity, status, evaluations = [] } = result;
  const meta = STATUS_META[status] || STATUS_META.potentially_eligible;
  const isScholarship = type === 'scholarship';
  const Icon = isScholarship ? GraduationCap : Landmark;
  const detailPath = isScholarship ? `/scholarships/${entity.id}` : `/schemes/${entity.id}`;
  const shownConditions = expanded ? evaluations : evaluations.slice(0, 3);
  const benefit = isScholarship ? entity.amount : entity.benefits;

  const handleCompare = () => {
    const outcome = toggleCompare({
      type,
      id: entity.id,
      name: entity.name,
      department: entity.department,
      category: entity.category,
      benefit,
      officialUrl: entity.officialUrl,
      eligibilitySummary: entity.eligibilitySummary,
    });
    if (!outcome.ok) {
      toast.error(outcome.message || 'Could not update comparison.');
      return;
    }
    setCompared(outcome.added);
    toast.success(outcome.added ? 'Added to comparison.' : 'Removed from comparison.');
  };

  return (
    <Card className={cn('overflow-hidden p-0', status === 'eligible' && 'ring-1 ring-emerald-200')}>
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
        <span
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-soft',
            isScholarship ? 'bg-brand-gradient' : 'bg-gradient-to-br from-sky-500 to-brand-600'
          )}
        >
          <Icon className="h-6 w-6" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={meta.badge}>
              <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} /> {meta.short || meta.label}
            </Badge>
            <Badge variant={entity.scope === 'Karnataka' ? 'purple' : 'brand'}>{entity.scope}</Badge>
            <Badge variant="neutral">{isScholarship ? 'Scholarship' : entity.category}</Badge>
          </div>

          <h3 className="mt-2 font-display text-lg font-bold leading-snug text-ink-900">
            <Link to={detailPath} className="transition hover:text-brand-700">{entity.name}</Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-ink-500">
            <Building2 className="h-3.5 w-3.5" /> {entity.department}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-ink-600">{meta.description}</p>
          <p className="mt-1 text-xs font-semibold text-brand-700">
            {t('common.nextStep')}: {t(`status.guidance.${status}`) || meta.guidance}
          </p>

          <div className="mt-3 rounded-2xl border border-brand-100 bg-brand-50/50 px-3.5 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-500">
              {isScholarship ? 'Scholarship amount' : 'Key benefit'}
            </p>
            <p className="mt-0.5 text-sm font-semibold text-ink-800">{benefit || 'See official portal'}</p>
          </div>

          {evaluations.length > 0 && (
            <div className="mt-4">
              <button
                onClick={() => setExpanded((v) => !v)}
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-500 transition hover:text-brand-700"
                aria-expanded={expanded}
              >
                Why this result
                <ChevronDown className={cn('h-4 w-4 transition', expanded && 'rotate-180')} />
              </button>
              <ul className="mt-2 space-y-1.5">
                {shownConditions.map((c, idx) => {
                  const { Icon: CIcon, className } = CONDITION_ICON[c.status] || CONDITION_ICON.unknown;
                  return (
                    <li key={`${c.field}-${idx}`} className="flex items-start gap-2 text-xs">
                      <CIcon className={cn('mt-0.5 h-4 w-4 shrink-0', className)} />
                      <span className={cn(c.status === 'fail' ? 'text-rose-700' : 'text-ink-600')}>
                        {c.reason}
                        {!c.required && <span className="ml-1 text-ink-400">(preference)</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {entity.documents?.length > 0 && (
            <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50/40 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-600">
                <FileText className="h-3.5 w-3.5" /> Documents to prepare
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {entity.documents.slice(0, 6).map((doc) => (
                  <span key={doc} className="chip bg-white text-ink-600">{doc}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-row items-center gap-2 sm:flex-col sm:items-stretch">
          <Link
            to={detailPath}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-brand-200 bg-white px-3.5 py-2 text-xs font-bold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50"
          >
            Details
          </Link>
          {entity.officialUrl && (
            <a
              href={entity.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-brand-gradient px-3.5 py-2 text-xs font-bold text-white shadow-soft transition hover:brightness-105"
            >
              {t('common.apply')} <ExternalLink className="h-3 w-3" />
            </a>
          )}
          <button
            onClick={handleCompare}
            className={cn(
              'inline-flex flex-1 items-center justify-center gap-1 rounded-full border px-3.5 py-2 text-xs font-bold transition',
              compared
                ? 'border-brand-300 bg-brand-50 text-brand-700'
                : 'border-slate-200 bg-white text-ink-600 hover:border-brand-300'
            )}
            title={t('cta.compare')}
          >
            <Layers className="h-3.5 w-3.5" /> {compared ? 'Added' : t('cta.compare')}
          </button>
          {onToggleSave && (
            <button
              onClick={() => onToggleSave(result)}
              className={cn(
                'inline-flex items-center justify-center gap-1 rounded-full border px-3.5 py-2 text-xs font-bold transition',
                saved
                  ? 'border-brand-300 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-ink-600 hover:border-brand-300'
              )}
            >
              {saved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
              {saved ? 'Saved' : 'Save'}
            </button>
          )}
        </div>
      </div>

      <div className="border-t border-brand-50 bg-brand-50/30 px-5 py-2.5">
        <p className="text-[11px] text-ink-500">
          {t('results.disclaimer')}
        </p>
      </div>
    </Card>
  );
}
