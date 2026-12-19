import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, Landmark, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import SchemeCard from '../components/SchemeCard';
import { Alert, Badge, Button, Card, EmptyState, Select, buttonClasses, cn } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { useI18n } from '../context/LanguageContext';
import { matchesCriterionField, quickEligibilityStatus } from '../services/quickEligibility';
import {
  EDUCATION_LEVELS, FARMER_STATUS, OCCUPATIONS, SCHEME_CATEGORIES, STUDENT_STATUS,
} from '../services/catalog';

const INITIAL = {
  q: '', category: '', scope: '', department: '', education: '', occupation: '',
  studentStatus: '', farmerStatus: '', eligibility: '',
};

function withAll(label, arr) {
  return [{ value: '', label }, ...arr.map((v) => ({ value: v, label: v }))];
}

export default function Schemes() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    ...INITIAL,
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
  });
  const [data, setData] = useState({ schemes: [], total: 0, departments: [], categories: [] });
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
        .get(`/schemes?${params.toString()}`)
        .then((d) => active && setData(d))
        .catch(() => {})
        .finally(() => active && setLoading(false));
    }, 220);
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
      .then((d) => setSavedIds(new Set(d.schemes.map((s) => s.id))))
      .catch(() => {});
  }, [user]);

  const update = (key) => (e) => setFilters((f) => ({ ...f, [key]: e.target.value }));
  const setCategory = (cat) => {
    setFilters((f) => ({ ...f, category: f.category === cat ? '' : cat }));
    setSearchParams(cat ? { category: cat } : {});
  };
  const reset = () => {
    setFilters({ ...INITIAL });
    setSearchParams({});
  };

  const activeCount = useMemo(
    () => Object.values(filters).filter(Boolean).length,
    [filters]
  );

  const visibleSchemes = useMemo(() => {
    const profileFilters = {
      education: filters.education,
      occupation: filters.occupation,
      studentStatus: filters.studentStatus,
      farmerStatus: filters.farmerStatus,
    };
    return (data.schemes || []).filter((s) => {
      if (!matchesCriterionField(s, ['education_level', 'educationLevel'], filters.education)) return false;
      if (!matchesCriterionField(s, ['occupation', 'parent_occupation'], filters.occupation)) return false;
      if (!matchesCriterionField(s, ['student_status'], filters.studentStatus)) return false;
      if (!matchesCriterionField(s, ['farmer_status'], filters.farmerStatus)) return false;
      if (filters.eligibility && quickEligibilityStatus(s, profileFilters) !== filters.eligibility) return false;
      return true;
    });
  }, [data.schemes, filters]);

  const toggleSave = async (s) => {
    if (!user) {
      toast.info('Log in to bookmark government schemes.');
      navigate('/login', { state: { from: '/schemes' } });
      return;
    }
    try {
      const res = await api.post(`/saved/scheme/${s.id}`);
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
          <Badge variant="info" className="mb-3"><Landmark className="h-3 w-3" /> {t('nav.schemes')}</Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{t('schemes.title')}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-600">{t('schemes.subtitle')}</p>
        </div>
        <Link to="/eligibility" className={buttonClasses('secondary', 'md')}>
          <Sparkles className="h-4 w-4" /> Check my eligibility
        </Link>
      </div>

      <Alert variant="warning" className="mt-5">
        Scheme details are demonstration content summarised from public information. Always verify benefits,
        eligibility and dates on the official government portal.
      </Alert>

      <div className="mt-6 flex flex-wrap gap-2">
        {SCHEME_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition',
              filters.category === cat
                ? 'border-brand-400 bg-brand-100 text-brand-700'
                : 'border-brand-100 bg-white/70 text-ink-600 hover:border-brand-300'
            )}
          >
            {cat}
            {filters.category === cat && <X className="h-3 w-3" />}
          </button>
        ))}
      </div>

      <Card className="mt-5 p-5">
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
              placeholder="Search schemes by name or department…"
              className="input-base pl-10"
              aria-label="Search schemes"
            />
          </div>
          <Select label="" value={filters.category} onChange={update('category')} options={withAll('All categories', SCHEME_CATEGORIES)} aria-label="Filter by category" />
          <Select label="" value={filters.scope} onChange={update('scope')} options={[{ value: '', label: 'All scopes' }, { value: 'Central', label: 'Central government' }, { value: 'Karnataka', label: 'Karnataka state' }]} aria-label="Filter by scope" />
          <Select label="" value={filters.department} onChange={update('department')} options={withAll('All departments', data.departments)} aria-label="Filter by department" />
          <Select label="" value={filters.education} onChange={update('education')} options={withAll('All education levels', EDUCATION_LEVELS)} aria-label="Filter by education level" />
          <Select label="" value={filters.occupation} onChange={update('occupation')} options={withAll('All occupations', OCCUPATIONS)} aria-label="Filter by occupation" />
          <Select label="" value={filters.studentStatus} onChange={update('studentStatus')} options={withAll('Any student status', STUDENT_STATUS)} aria-label="Filter by student status" />
          <Select label="" value={filters.farmerStatus} onChange={update('farmerStatus')} options={withAll('Any farmer status', FARMER_STATUS)} aria-label="Filter by farmer status" />
          <Select
            label=""
            value={filters.eligibility}
            onChange={update('eligibility')}
            options={[
              { value: '', label: 'Any eligibility result' },
              { value: 'eligible', label: 'Eligible from entered filters' },
              { value: 'potentially_eligible', label: 'Possibly eligible' },
              { value: 'not_eligible', label: 'Not eligible' },
            ]}
            aria-label="Filter by eligibility"
          />
          <div className="flex items-end text-xs font-semibold text-ink-500">
            {visibleSchemes.length} schemes found
          </div>
        </div>
      </Card>

      <div className="mt-6">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton h-80" />)}
          </div>
        ) : visibleSchemes.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No schemes match your filters"
            description="Try a different category or clear your search."
            action={<Button variant="secondary" onClick={reset}>Clear filters</Button>}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleSchemes.map((s) => (
              <SchemeCard key={s.id} scheme={s} saved={savedIds.has(s.id)} onToggleSave={toggleSave} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
