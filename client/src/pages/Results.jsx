import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import {
  CheckCircle2, Download, HelpCircle, Layers, RefreshCw, Search, Sparkles, XCircle,
} from 'lucide-react';
import { Alert, Badge, Button, Card, EmptyState, Input, Spinner, cn, buttonClasses } from '../components/ui';
import MatchCard from '../components/MatchCard';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { STATUS_META, formatINR } from '../lib/constants';

const STATUS_TABS = [
  { key: 'all', label: 'All results' },
  { key: 'eligible', label: 'Eligible' },
  { key: 'potentially_eligible', label: 'Potentially eligible' },
  { key: 'not_eligible', label: 'Not eligible' },
];

const TYPE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'scholarship', label: 'Scholarships' },
  { key: 'scheme', label: 'Schemes' },
];

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [result, setResult] = useState(null);
  const [ready, setReady] = useState(false);
  const [statusTab, setStatusTab] = useState('all');
  const [typeTab, setTypeTab] = useState('all');
  const [query, setQuery] = useState('');
  const [savedKeys, setSavedKeys] = useState(new Set());

  useEffect(() => {
    let data = location.state?.result;
    if (!data) {
      try {
        const raw = sessionStorage.getItem('scholarly_result');
        if (raw) data = JSON.parse(raw);
      } catch {
        data = null;
      }
    }
    setResult(data || null);
    setReady(true);
  }, [location.state]);

  useEffect(() => {
    if (!user) return;
    api
      .get('/saved')
      .then((data) => {
        const keys = new Set();
        data.scholarships.forEach((s) => keys.add(`scholarship-${s.id}`));
        data.schemes.forEach((s) => keys.add(`scheme-${s.id}`));
        setSavedKeys(keys);
      })
      .catch(() => {});
  }, [user]);

  const combined = useMemo(() => {
    if (!result) return [];
    return [
      ...(result.scholarships || []).map((r) => ({ ...r, type: 'scholarship' })),
      ...(result.schemes || []).map((r) => ({ ...r, type: 'scheme' })),
    ];
  }, [result]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return combined.filter((r) => {
      if (statusTab !== 'all' && r.status !== statusTab) return false;
      if (typeTab !== 'all' && r.type !== typeTab) return false;
      if (q && !`${r.entity.name} ${r.entity.department}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [combined, statusTab, typeTab, query]);

  const toggleSave = async (r) => {
    if (!user) {
      toast.info('Log in to save scholarships and schemes to your account.');
      navigate('/login', { state: { from: '/results' } });
      return;
    }
    const key = `${r.type}-${r.entity.id}`;
    const path = r.type === 'scholarship' ? `/saved/scholarship/${r.entity.id}` : `/saved/scheme/${r.entity.id}`;
    try {
      const data = await api.post(path);
      setSavedKeys((prev) => {
        const next = new Set(prev);
        if (data.saved) next.add(key);
        else next.delete(key);
        return next;
      });
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const downloadPdf = () => {
    if (!result) return;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const clean = (v) => String(v ?? '').replace(/₹/g, 'Rs. ').replace(/[^\x20-\x7E]/g, '');
    const margin = 14;
    const pageWidth = 210;
    let y = 20;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(58, 27, 139);
    doc.text('SCHOLARLY - Eligibility Results', margin, y);
    y += 8;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(90, 90, 90);
    doc.text(`Generated on ${new Date().toLocaleString('en-IN')}`, margin, y);
    y += 5;
    doc.text(
      'Preliminary automated match. Not an official eligibility determination. Verify on official government portals.',
      margin,
      y,
      { maxWidth: pageWidth - margin * 2 }
    );
    y += 10;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 30);
    doc.text(
      `Summary: Eligible ${result.summary?.eligible ?? 0}  |  Potentially eligible ${result.summary?.potentially ?? 0}  |  Not eligible ${result.summary?.notEligible ?? 0}`,
      margin,
      y
    );
    y += 4;
    doc.setDrawColor(220, 214, 255);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;

    const entries = [...(result.scholarships || []), ...(result.schemes || [])];
    entries.forEach((entry) => {
      if (y > 268) {
        doc.addPage();
        y = 20;
      }
      const statusLabel = STATUS_META[entry.status]?.label || entry.status;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(30, 30, 30);
      const nameLines = doc.splitTextToSize(clean(entry.entity.name), pageWidth - margin * 2);
      doc.text(nameLines, margin, y);
      y += nameLines.length * 5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(90, 90, 90);
      const meta = `${entry.type === 'scholarship' ? 'Scholarship' : 'Scheme'} | ${entry.entity.department || ''} | Status: ${statusLabel}`;
      doc.text(doc.splitTextToSize(clean(meta), pageWidth - margin * 2), margin, y);
      y += 5;
      doc.setTextColor(60, 60, 60);
      const benefit = entry.type === 'scholarship' ? entry.entity.amount : entry.entity.benefits;
      if (benefit) {
        doc.text(doc.splitTextToSize(`Benefit: ${clean(benefit)}`, pageWidth - margin * 2), margin, y);
        y += 5;
      }
      doc.setTextColor(120, 120, 120);
      doc.text(doc.splitTextToSize(clean(`Source: ${entry.entity.officialUrl || 'Official portal'}`), pageWidth - margin * 2), margin, y);
      y += 9;
    });

    doc.save('scholarly-eligibility-results.pdf');
    toast.success('PDF downloaded.');
  };

  if (!ready) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="container-page py-16">
        <Card className="mx-auto max-w-2xl p-8">
          <EmptyState
            icon={Sparkles}
            title="No results yet"
            description="Run the eligibility checker to see scholarships and schemes matched to your profile."
            action={
              <Link to="/eligibility" className={buttonClasses('primary', 'md')}>
                <Sparkles className="h-4 w-4" /> Start eligibility check
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const summary = result.summary || { eligible: 0, potentially: 0, notEligible: 0, total: 0 };
  const profile = result.profile || {};

  const summaryCards = [
    { key: 'eligible', icon: CheckCircle2, label: 'Eligible', value: summary.eligible, tint: 'text-emerald-600 bg-emerald-50' },
    { key: 'potential', icon: HelpCircle, label: 'Potentially eligible', value: summary.potentially, tint: 'text-amber-600 bg-amber-50' },
    { key: 'not', icon: XCircle, label: 'Not eligible', value: summary.notEligible, tint: 'text-rose-600 bg-rose-50' },
    { key: 'total', icon: Layers, label: 'Total checked', value: summary.total, tint: 'text-brand-600 bg-brand-50' },
  ];

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="brand" className="mb-3"><Sparkles className="h-3 w-3" /> Analysis complete</Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">Your eligibility results</h1>
          <p className="mt-1.5 text-sm text-ink-600">
            {result.generatedAt ? new Date(result.generatedAt).toLocaleString('en-IN') : 'Just now'} ·{' '}
            {result.authenticated ? 'Saved to your account' : 'Guest session'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => navigate('/eligibility')}>
            <RefreshCw className="h-4 w-4" /> Edit answers
          </Button>
          <Button onClick={downloadPdf}>
            <Download className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </div>

      {!user && (
        <Alert variant="info" className="mt-5" title="Want to save these results?">
          <span>
            Create a free account to save matches, bookmark schemes and revisit this analysis later.{' '}
            <Link to="/register" className="font-bold underline">Sign up</Link> or{' '}
            <Link to="/login" state={{ from: '/results' }} className="font-bold underline">log in</Link>.
          </span>
        </Alert>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((c) => (
          <Card key={c.key} className="flex items-center gap-3 p-4">
            <span className={cn('flex h-11 w-11 items-center justify-center rounded-2xl', c.tint)}>
              <c.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold text-ink-900">{c.value}</p>
              <p className="text-xs font-semibold text-ink-500">{c.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-xs text-ink-600">
        <span><span className="font-semibold text-ink-800">Profile:</span> {profile.age || '—'} yrs · {profile.gender || '—'}</span>
        <span><span className="font-semibold text-ink-800">Category:</span> {profile.category || '—'}</span>
        <span><span className="font-semibold text-ink-800">Education:</span> {profile.educationLevel || '—'}</span>
        <span><span className="font-semibold text-ink-800">Income:</span> {formatINR(profile.annualIncome)}</span>
        <span><span className="font-semibold text-ink-800">Residence:</span> {profile.residence || '—'}</span>
      </Card>

      <Alert variant="warning" className="mt-4">
        These matches are generated by an automated rule engine against demonstration data. They are not official
        approval. Always confirm eligibility, amounts and deadlines on the official government portal.
      </Alert>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-1.5 overflow-x-auto rounded-full border border-brand-100 bg-white/70 p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusTab(tab.key)}
              className={cn(
                'whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                statusTab === tab.key ? 'bg-brand-gradient text-white shadow-soft' : 'text-ink-600 hover:bg-brand-50'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex gap-1.5 rounded-full border border-brand-100 bg-white/70 p-1">
            {TYPE_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setTypeTab(tab.key)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-bold transition',
                  typeTab === tab.key ? 'bg-ink-900 text-white' : 'text-ink-600 hover:bg-brand-50'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search results…"
              className="input-base py-2 pl-9 text-xs"
              aria-label="Search results"
            />
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matches for this filter"
            description="Try a different status tab or clear your search."
            action={
              <Button variant="secondary" onClick={() => { setStatusTab('all'); setTypeTab('all'); setQuery(''); }}>
                Clear filters
              </Button>
            }
          />
        ) : (
          filtered.map((r) => (
            <MatchCard
              key={`${r.type}-${r.entity.id}`}
              result={r}
              saved={savedKeys.has(`${r.type}-${r.entity.id}`)}
              onToggleSave={toggleSave}
            />
          ))
        )}
      </div>
    </div>
  );
}
