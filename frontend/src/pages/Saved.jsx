import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, GraduationCap, Landmark, Search } from 'lucide-react';
import ScholarshipCard from '../components/ScholarshipCard';
import SchemeCard from '../components/SchemeCard';
import { Badge, Card, EmptyState, Spinner, buttonClasses, cn } from '../components/ui';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export default function Saved() {
  const toast = useToast();
  const [data, setData] = useState({ scholarships: [], schemes: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('scholarships');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/saved')
      .then((d) => active && setData(d))
      .catch((err) => toast.error(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remove = async (item, type) => {
    try {
      await api.post(`/saved/${type}/${item.id}`);
      setData((d) => ({
        ...d,
        [type === 'scholarship' ? 'scholarships' : 'schemes']: d[type === 'scholarship' ? 'scholarships' : 'schemes'].filter(
          (x) => x.id !== item.id
        ),
      }));
      toast.success('Removed from saved items.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const q = query.trim().toLowerCase();
  const scholarships = data.scholarships.filter((s) => !q || s.name.toLowerCase().includes(q));
  const schemes = data.schemes.filter((s) => !q || s.name.toLowerCase().includes(q));
  const total = data.scholarships.length + data.schemes.length;

  const tabs = [
    { key: 'scholarships', label: 'Scholarships', count: data.scholarships.length, icon: GraduationCap },
    { key: 'schemes', label: 'Schemes', count: data.schemes.length, icon: Landmark },
  ];

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-500">Your library</p>
          <h1 className="mt-1 flex items-center gap-2 font-display text-3xl font-extrabold text-ink-900">
            <Bookmark className="h-7 w-7 text-brand-500" /> Saved items
          </h1>
          <p className="mt-1 text-sm text-ink-600">{total} bookmarked opportunities.</p>
        </div>
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved items…"
            className="input-base pl-10"
            aria-label="Search saved items"
          />
        </div>
      </div>

      <div className="mt-6 flex gap-1.5 rounded-full border border-brand-100 bg-white/70 p-1 sm:w-fit">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition sm:flex-none',
              tab === t.key ? 'bg-brand-gradient text-white shadow-soft' : 'text-ink-600 hover:bg-brand-50'
            )}
          >
            <t.icon className="h-4 w-4" /> {t.label}
            <span className={cn('rounded-full px-1.5 text-xs', tab === t.key ? 'bg-white/20' : 'bg-brand-100 text-brand-700')}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-80" />)}
        </div>
      ) : tab === 'scholarships' ? (
        scholarships.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {scholarships.map((s) => (
              <ScholarshipCard key={s.id} scholarship={s} saved onToggleSave={() => remove(s, 'scholarship')} />
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              icon={GraduationCap}
              title="No saved scholarships"
              description="Bookmark scholarships while exploring to find them here."
              action={<Link to="/scholarships" className={buttonClasses('primary', 'md')}>Explore scholarships</Link>}
            />
          </div>
        )
      ) : schemes.length ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {schemes.map((s) => (
            <SchemeCard key={s.id} scheme={s} saved onToggleSave={() => remove(s, 'scheme')} />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={Landmark}
            title="No saved schemes"
            description="Bookmark government schemes while exploring to find them here."
            action={<Link to="/schemes" className={buttonClasses('primary', 'md')}>Explore schemes</Link>}
          />
        </div>
      )}
    </div>
  );
}
