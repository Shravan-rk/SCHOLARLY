import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, GraduationCap, RotateCcw, Search, Sparkles } from 'lucide-react';
import ScholarshipCard from '../components/ScholarshipCard';
import { Alert, Badge, Button, Card, EmptyState, Select, buttonClasses } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { CATEGORIES, EDUCATION_LEVELS, STATES } from '../lib/constants';

const INITIAL = {
  q: '', education: '', category: '', state: '', income: '', department: '', scope: '', sort: '',
};

function withAll(label, arr) {
  return [{ value: '', label }, ...arr.map((v) => ({ value: v, label: v }))];
}

export default function Scholarships() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    ...INITIAL,
    category: searchParams.get('category') || '',
    education: searchParams.get('education') || '',
    state: searchParams.get('state') || '',
  });
  const [data, setData] = useState({ scholarships: [], total: 0, departments: [] });
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState(new Set());

  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
      api
        .get(`/scholarships?${params.toString()}`)
        .then((d) => {
          if (active) setData(d);
        })
        .catch(() => {})
        .finally(() => active && setLoading(false));
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filters]);

  useEffect(() => {
    if (!user) {
      setSavedIds(new Set());
      return;
    }
    api
      .get('/saved')
      .then((d) => setSavedIds(new Set(d.scholarships.map((s) => s.id))))
      .catch(() => {});
  }, [user]);

  const update = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  const reset = () => setFilters({ ...INITIAL });

  const activeCount = useMemo(
    () => Object.entries(filters).filter(([k, v]) => v && k !== 'sort').length,
    [filters]
  );

  const toggleSave = async (s) => {
    if (!user) {
      toast.info('Log in to bookmark scholarships.');
      navigate('/login', { state: { from: '/scholarships' } });
      return;
    }
    try {
      const res = await api.post(`/saved/scholarship/${s.id}`);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (res.saved) next.add(s.id);
        else next.delete(s.id);
        return next;
      });
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="brand" className="mb-3"><GraduationCap className="h-3 w-3" /> Scholarship explorer</Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">Discover scholarships</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-600">
            Search and filter sample scholarship programmes by education, category, state and income.
          </p>
        </div>
        <Link to="/eligibility" className={buttonClasses('secondary', 'md')}>
          <Sparkles className="h-4 w-4" /> Check my eligibility
        </Link>
      </div>

      <Alert variant="warning" className="mt-5">
        All scholarship entries are demonstration data. Amounts, eligibility conditions and deadlines must be
        verified on the official government portal before applying.
      </Alert>

      <Card className="mt-6 p-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-ink-800">
            <Filter className="h-4 w-4 text-brand-500" /> Filters
            {activeCount > 0 && <Badge variant="brand">{activeCount} active</Badge>}
          </div>
          <button onClick={reset} className="flex items-center gap-1 text-xs font-bold text-ink-500 hover:text-brand-700">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={filters.q}
              onChange={update('q')}
              placeholder="Search by scholarship name or department…"
              className="input-base pl-10"
              aria-label="Search scholarships"
            />
          </div>
          <Select label="" value={filters.education} onChange={update('education')} options={withAll('All education levels', EDUCATION_LEVELS)} aria-label="Filter by education level" />
          <Select label="" value={filters.category} onChange={update('category')} options={withAll('All categories', CATEGORIES)} aria-label="Filter by category" />
          <Select label="" value={filters.state} onChange={update('state')} options={withAll('All states', STATES)} aria-label="Filter by state" />
          <Select label="" value={filters.scope} onChange={update('scope')} options={[{ value: '', label: 'All scopes' }, { value: 'Central', label: 'Central government' }, { value: 'Karnataka', label: 'Karnataka state' }]} aria-label="Filter by scope" />
          <Select label="" value={filters.department} onChange={update('department')} options={withAll('All departments', data.departments)} aria-label="Filter by department" />
          <Select label="" value={filters.sort} onChange={update('sort')} options={[{ value: '', label: 'Sort: Featured' }, { value: 'deadline', label: 'Sort: Deadline' }, { value: 'income', label: 'Sort: Income limit' }]} aria-label="Sort scholarships" />
        </div>
        <div className="mt-3 flex flex-col gap-2 text-xs text-ink-500 sm:flex-row sm:items-center">
          <span className="font-semibold text-ink-700">{data.total} scholarships</span>
          <span className="hidden sm:block">·</span>
          <label className="flex items-center gap-2">
            <span>Your annual family income (₹)</span>
            <input
              type="number"
              min="0"
              value={filters.income}
              onChange={update('income')}
              placeholder="e.g. 250000"
              className="input-base w-40 py-1.5 text-xs"
              aria-label="Filter by your annual family income"
            />
          </label>
          <span className="text-ink-400">Shows scholarships whose income limit is at least your entered income.</span>
        </div>
      </Card>

      <div className="mt-6">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton h-80" />)}
          </div>
        ) : data.scholarships.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No scholarships match your filters"
            description="Try widening your filters or clearing the search."
            action={<Button variant="secondary" onClick={reset}>Clear filters</Button>}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.scholarships.map((s) => (
              <ScholarshipCard
                key={s.id}
                scholarship={s}
                saved={savedIds.has(s.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
