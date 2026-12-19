import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  ArrowRight, Bookmark, CalendarClock, CheckCircle2, Eye, GraduationCap, Landmark,
  LineChart, Search, Sparkles, Target, Trash2,
} from 'lucide-react';
import {
  Badge, Button, Card, EmptyState, ProgressRing, Spinner, buttonClasses, cn,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { formatDate } from '../services/catalog';

const PIE_COLORS = ['#10b981', '#f59e0b', '#f43f5e'];

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();

  const [dash, setDash] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/dashboard').catch(() => null),
      api.get('/recently-viewed').catch(() => ({ items: [] })),
    ])
      .then(([d, r]) => {
        setDash(d);
        setRecent(r?.items || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const removeReminder = async (id) => {
    try {
      await api.delete(`/reminders/${id}`);
      setDash((d) => (d ? { ...d, reminders: d.reminders.filter((r) => r.id !== id) } : d));
      toast.success('Reminder removed.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const summary = dash?.latestCheck?.summary;
  const pieData = useMemo(
    () =>
      [
        { name: 'Eligible', value: summary?.eligible || 0 },
        { name: 'Potential', value: summary?.potentially || 0 },
        { name: 'Not eligible', value: summary?.notEligible || 0 },
      ].filter((d) => d.value > 0),
    [summary]
  );

  const activityData = useMemo(
    () => [
      { name: 'Saved scholarships', value: dash?.savedScholarships || 0 },
      { name: 'Saved schemes', value: dash?.savedSchemes || 0 },
      { name: 'Eligibility checks', value: dash?.checks || 0 },
    ],
    [dash]
  );

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  })();

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-ink-500">
          <Spinner className="h-8 w-8" />
          <p className="text-sm">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  const completion = dash?.completion || 0;
  const stats = [
    { icon: Bookmark, label: 'Saved scholarships', value: dash?.savedScholarships || 0, tint: 'bg-brand-50 text-brand-600' },
    { icon: Landmark, label: 'Saved schemes', value: dash?.savedSchemes || 0, tint: 'bg-sky-50 text-sky-600' },
    { icon: Target, label: 'Eligibility checks', value: dash?.checks || 0, tint: 'bg-emerald-50 text-emerald-600' },
    { icon: Sparkles, label: 'Profile strength', value: `${completion}%`, tint: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-500">{greeting}</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900">
            {user?.fullName?.split(' ')[0] || 'Student'}'s dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-600">Here's your personalised opportunity overview.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/eligibility" className={buttonClasses('primary', 'md')}>
            <Sparkles className="h-4 w-4" /> Run eligibility check
          </Link>
          <Link to="/profile" className={buttonClasses('secondary', 'md')}>
            Edit profile
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="flex items-center gap-3 p-4">
            <span className={cn('flex h-11 w-11 items-center justify-center rounded-2xl', s.tint)}>
              <s.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-2xl font-extrabold text-ink-900">{s.value}</p>
              <p className="text-xs font-semibold text-ink-500">{s.label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* Charts */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink-900">
              <LineChart className="h-4 w-4 text-brand-500" /> Eligibility breakdown
            </h2>
            {dash?.latestCheck && (
              <Badge variant="neutral">{formatDate(dash.latestCheck.createdAt)}</Badge>
            )}
          </div>
          {pieData.length > 0 ? (
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={78} paddingAngle={4}>
                      {pieData.map((entry, i) => (
                        <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ebe7ff', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col justify-center gap-2">
                {pieData.map((entry, i) => (
                  <div key={entry.name} className="flex items-center justify-between rounded-xl bg-brand-50/50 px-3 py-2">
                    <span className="flex items-center gap-2 text-xs font-semibold text-ink-700">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {entry.name}
                    </span>
                    <span className="font-display text-sm font-bold text-ink-900">{entry.value}</span>
                  </div>
                ))}
                <Link to="/results" className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:gap-2">
                  View full results <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                icon={Target}
                title="No eligibility checks yet"
                description="Run your first check to see a personalised breakdown here."
                action={<Link to="/eligibility" className={buttonClasses('primary', 'sm')}>Run a check</Link>}
              />
            </div>
          )}

          <div className="mt-4 border-t border-brand-50 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400">Your activity</h3>
            <div className="mt-2 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0ecff" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#655c88' }} axisLine={false} tickLine={false} interval={0} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#655c88' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ebe7ff', fontSize: 12 }} />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#7c4dff" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        {/* Profile completion */}
        <Card className="flex flex-col items-center p-5 text-center">
          <h2 className="self-start font-display text-base font-bold text-ink-900">Profile completion</h2>
          <div className="my-4">
            <ProgressRing value={completion} size={132} stroke={11} />
          </div>
          <p className="text-sm text-ink-600">
            {completion >= 90
              ? 'Excellent! Your profile is nearly complete.'
              : 'Complete your profile for more accurate matches.'}
          </p>
          <Link to="/profile" className={cn(buttonClasses('secondary', 'sm'), 'mt-4 w-full')}>
            Update profile
          </Link>
          <div className="mt-4 w-full space-y-2 border-t border-brand-50 pt-4 text-left">
            <QuickLink to="/saved" icon={Bookmark} label="Saved items" />
            <QuickLink to="/scholarships" icon={GraduationCap} label="Explore scholarships" />
            <QuickLink to="/schemes" icon={Landmark} label="Explore schemes" />
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* Reminders */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink-900">
              <CalendarClock className="h-4 w-4 text-brand-500" /> Upcoming reminders
            </h2>
            <Badge variant="brand">{dash?.reminders?.length || 0}</Badge>
          </div>
          <div className="mt-3 space-y-2.5">
            {dash?.reminders?.length ? (
              dash.reminders.map((r) => (
                <div key={r.id} className="flex items-start gap-3 rounded-2xl border border-brand-50 bg-white/60 p-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <CalendarClock className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={r.type === 'scholarship' ? `/scholarships/${r.entityId}` : `/schemes/${r.entityId}`}
                      className="block truncate text-sm font-bold text-ink-800 hover:text-brand-700"
                    >
                      {r.entityName}
                    </Link>
                    <p className="text-xs text-ink-500">
                      {r.remindOn ? formatDate(r.remindOn) : 'No date'} · {r.type}
                    </p>
                    {r.note && <p className="mt-0.5 line-clamp-1 text-xs text-ink-400">{r.note}</p>}
                  </div>
                  <button
                    onClick={() => removeReminder(r.id)}
                    className="rounded-full p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove reminder"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            ) : (
              <p className="rounded-2xl border border-dashed border-brand-100 p-6 text-center text-sm text-ink-500">
                No reminders yet. Set one from any scholarship or scheme detail page.
              </p>
            )}
          </div>
        </Card>

        {/* Recently viewed */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-ink-900">
              <Eye className="h-4 w-4 text-brand-500" /> Recently viewed
            </h2>
          </div>
          <div className="mt-3 space-y-2.5">
            {recent.length ? (
              recent.map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  to={item.type === 'scholarship' ? `/scholarships/${item.id}` : `/schemes/${item.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-brand-50 bg-white/60 p-3 transition hover:border-brand-200"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    {item.type === 'scholarship' ? <GraduationCap className="h-4 w-4" /> : <Landmark className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink-800">{item.name}</p>
                    <p className="truncate text-xs text-ink-500">{item.department}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-300" />
                </Link>
              ))
            ) : (
              <p className="rounded-2xl border border-dashed border-brand-100 p-6 text-center text-sm text-ink-500">
                Nothing viewed yet. Explore scholarships and schemes to get started.
              </p>
            )}
          </div>
        </Card>
      </div>

      {(!dash?.checks || completion < 100) && (
        <Card className="mt-5 flex flex-col items-start justify-between gap-3 bg-brand-gradient p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <CheckCircle2 className="h-4 w-4" /> Make the most of this platform
            </p>
            <p className="mt-1 text-sm text-white/80">
              {completion < 100
                ? 'Complete your profile and run an eligibility check for sharper matches.'
                : 'Run another eligibility check whenever your details change.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/profile" className={buttonClasses('outline', 'sm')}>Complete profile</Link>
            <Link to="/eligibility" className={buttonClasses('secondary', 'sm')}>Run check</Link>
          </div>
        </Card>
      )}
    </div>
  );
}

function QuickLink({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
    >
      <span className="flex items-center gap-2"><Icon className="h-4 w-4 text-brand-500" /> {label}</span>
      <ArrowRight className="h-4 w-4 text-ink-300" />
    </Link>
  );
}
