import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Bookmark, BookmarkCheck, Building2, CalendarDays, CheckCircle2, ExternalLink,
  FileText, GraduationCap, IndianRupee, Layers, Printer, ShieldCheck, Wallet,
} from 'lucide-react';
import {
  Alert, Badge, Button, Card, EmptyState, Spinner, buttonClasses, cn,
} from '../components/ui';
import ReminderForm from '../components/ReminderForm';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { isCompared, toggleCompare } from '../services/compare';
import { formatDate, formatINR } from '../services/catalog';
import { documentKey, useDocumentChecklist } from '../hooks/useDocumentChecklist';

export default function ScholarshipDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [compared, setCompared] = useState(() => isCompared('scholarship', id));
  const [documents, setDocuments] = useState([]);
  const { checkedDocs, toggleDoc } = useDocumentChecklist('scholarship', id, documents, user);

  useEffect(() => {
    setCompared(isCompared('scholarship', id));
  }, [id]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/scholarships/${id}`)
      .then((d) => {
        if (!active) return;
        setData(d);
        setDocuments(d.scholarship?.documents || []);
        setSaved(d.saved);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, user]);

  const toggleSave = async () => {
    if (!user) {
      toast.info('Log in to save this scholarship.');
      navigate('/login', { state: { from: `/scholarships/${id}` } });
      return;
    }
    try {
      const res = await api.post(`/saved/scholarship/${id}`);
      setSaved(res.saved);
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCompare = () => {
    if (!data?.scholarship) return;
    const s = data.scholarship;
    const outcome = toggleCompare({
      type: 'scholarship',
      id: s.id,
      name: s.name,
      department: s.department,
      category: s.categories?.[0] || 'Scholarship',
      benefit: s.amount,
      officialUrl: s.officialUrl,
      eligibilitySummary: s.eligibilitySummary,
    });
    if (!outcome.ok) {
      toast.error(outcome.message || 'Could not update comparison.');
      return;
    }
    setCompared(outcome.added);
    toast.success(outcome.added ? 'Added to comparison.' : 'Removed from comparison.');
  };

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-ink-500">
          <Spinner className="h-8 w-8" />
          <p className="text-sm">Loading scholarship details…</p>
        </div>
      </div>
    );
  }

  if (error || !data?.scholarship) {
    return (
      <div className="container-page py-16">
        <Card className="mx-auto max-w-xl p-8">
          <EmptyState
            icon={GraduationCap}
            title="Scholarship not found"
            description={error || 'This scholarship may have been removed.'}
            action={<Link to="/scholarships" className={buttonClasses('primary', 'md')}>Back to scholarships</Link>}
          />
        </Card>
      </div>
    );
  }

  const { scholarship, criteria } = data;
  const docs = scholarship.documents || [];

  return (
    <div className="container-page py-8">
      <Link to="/scholarships" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 transition hover:text-brand-700">
        <ArrowLeft className="h-4 w-4" /> Back to scholarships
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={scholarship.scope === 'Karnataka' ? 'purple' : 'brand'}>{scholarship.scope}</Badge>
              <Badge variant="neutral">Scholarship</Badge>
              <Badge variant="warning">Demo data — verify on official portal</Badge>
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight text-ink-900 sm:text-3xl">
              {scholarship.name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-ink-500">
              <Building2 className="h-4 w-4" /> {scholarship.department}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-600">{scholarship.description}</p>

            <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient text-white">
                <IndianRupee className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-500">Scholarship amount</p>
                <p className="text-base font-bold text-ink-900">{scholarship.amount || 'See official portal'}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {(scholarship.educationLevels || []).map((l) => <span key={l} className="chip">{l}</span>)}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-ink-900">Eligibility overview</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-600">{scholarship.eligibilitySummary}</p>
            {criteria.length > 0 && (
              <>
                <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-ink-400">Configured conditions</h3>
                <ul className="mt-2 space-y-2">
                  {criteria.map((c) => (
                    <li key={c.id} className="flex items-start gap-2 rounded-xl border border-brand-50 bg-white/60 px-3 py-2 text-sm text-ink-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                      <span>
                        {c.label}
                        {!c.required && <span className="ml-1 text-xs text-ink-400">(preference)</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Link to="/eligibility" className={cn(buttonClasses('secondary', 'sm'), 'mt-4')}>
              <Wallet className="h-4 w-4" /> Check my eligibility
            </Link>
          </Card>

          <Card className="p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink-900">
              <FileText className="h-5 w-5 text-brand-500" /> Required documents
            </h2>
            <p className="mt-1 text-xs text-ink-500">
              Tick items off as you collect them. {user ? 'Your progress is saved to your account.' : 'Your progress is saved on this device.'}
            </p>
            <ul className="mt-3 space-y-2">
              {docs.map((doc, idx) => {
                const checked = checkedDocs.has(documentKey(doc, idx));
                return (
                  <li key={`${doc}-${idx}`}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-brand-50 bg-white/60 px-3 py-2.5 text-sm transition hover:border-brand-200">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDoc(doc, idx)}
                        className="h-4 w-4 rounded border-brand-300 text-brand-600 focus:ring-brand-400"
                      />
                      <span className={cn(checked ? 'text-ink-400 line-through' : 'text-ink-700')}>{doc}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Alert variant="warning" title="Verify before you apply">
            This is demonstration data. Amounts, deadlines and eligibility conditions change. Final eligibility is
            decided by the concerned government department. Confirm every detail on the official portal and never
            pay any unofficial agent.
          </Alert>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
          <Card className="p-5">
            <div className="space-y-2.5">
              {scholarship.officialUrl && (
                <a
                  href={scholarship.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonClasses('primary', 'md'), 'w-full')}
                >
                  Apply on official portal <ExternalLink className="h-4 w-4" />
                </a>
              )}
              <Button variant="secondary" className="w-full" onClick={toggleSave}>
                {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                {saved ? 'Saved' : 'Save scholarship'}
              </Button>
              <Button variant="ghost" className="w-full" onClick={handleCompare}>
                <Layers className="h-4 w-4" /> {compared ? 'Added to comparison' : 'Add to comparison'}
              </Button>
              <Button variant="ghost" className="w-full no-print" onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> Print details
              </Button>
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <Fact icon={CalendarDays} label="Application window">
                {scholarship.openDate || scholarship.closeDate
                  ? `${formatDate(scholarship.openDate) || '—'} → ${formatDate(scholarship.closeDate) || '—'}`
                  : 'Check official portal'}
              </Fact>
              <Fact icon={Wallet} label="Income limit">{scholarship.maxIncome ? formatINR(scholarship.maxIncome) : 'As per norms'}</Fact>
              <Fact icon={GraduationCap} label="Gender">{scholarship.gender || 'Any'}</Fact>
              <Fact icon={ShieldCheck} label="States">
                {(scholarship.states || []).includes('All') ? 'All India' : (scholarship.states || []).join(', ')}
              </Fact>
            </dl>

            <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/50 p-3 text-[11px] leading-relaxed text-ink-500">
              <span className="font-semibold text-ink-700">Source:</span> {scholarship.dataSource || 'Official portal'}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-base font-bold text-ink-900">Set a reminder</h2>
            <p className="mb-3 mt-1 text-xs text-ink-500">Track this application from your dashboard.</p>
            <ReminderForm type="scholarship" entityId={scholarship.id} />
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Fact({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-brand-50 pb-2.5 last:border-0 last:pb-0">
      <dt className="flex items-center gap-1.5 text-ink-500">
        <Icon className="h-4 w-4 text-brand-400" /> {label}
      </dt>
      <dd className="text-right text-xs font-semibold text-ink-800">{children}</dd>
    </div>
  );
}
