import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, GraduationCap, Landmark, Scale, Trash2 } from 'lucide-react';
import { Alert, Badge, Button, Card, EmptyState, buttonClasses } from '../components/ui';
import { clearCompare, getCompareItems, removeCompare } from '../services/compare';
import { api } from '../services/api';

function TypeIcon({ type, className = 'h-4 w-4' }) {
  return type === 'scheme' ? <Landmark className={className} /> : <GraduationCap className={className} />;
}

export default function Compare() {
  const [items, setItems] = useState(getCompareItems);
  const [verified, setVerified] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const sync = () => setItems(getCompareItems());
    window.addEventListener('comparechange', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('comparechange', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (items.length === 0) {
      setVerified([]);
      return undefined;
    }
    let active = true;
    setLoading(true);
    api
      .post('/compare', { items: items.map(({ type, id }) => ({ type, id })) })
      .then((d) => active && setVerified(d.items || []))
      .catch(() => active && setVerified([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [items]);

  const displayItems = verified.length ? verified : items;

  const handleRemove = (item) => {
    setVerified([]);
    setItems(removeCompare(item.type, item.id));
  };
  const handleClear = () => {
    setVerified([]);
    setItems(clearCompare());
  };

  const rows = [
    {
      label: 'Type',
      render: (item) => (
        <Badge variant={item.type === 'scheme' ? 'info' : 'brand'}>
          <TypeIcon type={item.type} className="h-3 w-3" /> {item.type === 'scheme' ? 'Scheme' : 'Scholarship'}
        </Badge>
      ),
    },
    { label: 'Department', render: (item) => item.department || '—' },
    { label: 'Category', render: (item) => item.category || '—' },
    { label: 'Scope', render: (item) => item.scope || '—' },
    { label: 'Benefit / amount', render: (item) => item.benefit || 'See official portal' },
    {
      label: 'Eligibility summary',
      render: (item) => item.eligibilitySummary || 'Not available here — check the official listing.',
    },
    {
      label: 'Documents',
      render: (item) => {
        const docs = Array.isArray(item.documents) ? item.documents : [];
        return docs.length ? docs.join(', ') : 'See official portal';
      },
    },
    {
      label: 'Official link',
      render: (item) => (item.officialUrl ? (
        <a
          href={item.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"
        >
          Open portal <ExternalLink className="h-3.5 w-3.5" />
        </a>
      ) : (
        <span className="text-ink-400">Not provided</span>
      )),
    },
  ];

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-500">Side by side</p>
            <h1 className="mt-1 flex items-center gap-2 font-display text-3xl font-extrabold text-ink-900">
              <Scale className="h-7 w-7 text-brand-500" /> Compare opportunities
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
              Review up to three scholarships or schemes at a time. Add items from their detail pages.
            </p>
          </div>
          {items.length > 0 && (
            <Button variant="secondary" size="sm" onClick={handleClear}>
              <Trash2 className="h-4 w-4" /> Clear all
            </Button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={Scale}
              title="Nothing to compare yet"
              description="Add scholarships or schemes from their detail pages, then review them side by side here."
              action={(
                <div className="flex flex-wrap justify-center gap-2">
                  <Link to="/scholarships" className={buttonClasses('primary', 'md')}>Browse scholarships</Link>
                  <Link to="/schemes" className={buttonClasses('secondary', 'md')}>Browse schemes</Link>
                </div>
              )}
            />
          </div>
        ) : (
          <>
            <div className="mt-6">
              <div className="flex items-center gap-2">
                <Badge variant="brand">Comparing {displayItems.length} of 3</Badge>
                {loading && <span className="text-xs text-ink-400">Refreshing official catalogue details…</span>}
              </div>
            </div>

            <Card className="mt-4 hidden overflow-hidden lg:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-brand-100 bg-brand-50/50">
                      <th className="w-44 px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-ink-400">
                        Detail
                      </th>
                      {displayItems.map((item) => (
                        <th key={`${item.type}-${item.id}`} className="min-w-[240px] px-5 py-4 text-left align-top">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 items-start gap-2">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600">
                                <TypeIcon type={item.type} />
                              </span>
                              <span className="font-display text-base font-bold leading-snug text-ink-900">{item.name}</span>
                            </div>
                            <button
                              onClick={() => handleRemove(item)}
                              className="rounded-full p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.label} className="border-b border-brand-50 last:border-0">
                        <th scope="row" className="px-5 py-4 text-left align-top text-xs font-bold uppercase tracking-wider text-ink-400">
                          {row.label}
                        </th>
                        {displayItems.map((item) => (
                          <td key={`${item.type}-${item.id}`} className="px-5 py-4 align-top leading-relaxed text-ink-700">
                            {row.render(item)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <div className="mt-4 grid gap-4 lg:hidden">
              {displayItems.map((item) => (
                <Card key={`${item.type}-${item.id}`} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <TypeIcon type={item.type} className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-base font-bold leading-snug text-ink-900">{item.name}</p>
                        <Badge variant={item.type === 'scheme' ? 'info' : 'brand'} className="mt-1">
                          {item.type === 'scheme' ? 'Scheme' : 'Scholarship'}
                        </Badge>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemove(item)}
                      className="rounded-full p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <dl className="mt-4 space-y-3">
                    {rows.filter((row) => row.label !== 'Type').map((row) => (
                      <div key={row.label}>
                        <dt className="text-[10px] font-bold uppercase tracking-wider text-ink-400">{row.label}</dt>
                        <dd className="mt-0.5 text-sm leading-relaxed text-ink-700">{row.render(item)}</dd>
                      </div>
                    ))}
                  </dl>
                </Card>
              ))}
            </div>
          </>
        )}

        <Alert variant="warning" className="mt-6" title="Verify before you apply">
          Details shown here may be demonstration data. Benefits, deadlines and eligibility change — confirm every
          detail on the official portal before applying.
        </Alert>
      </div>
    </div>
  );
}
