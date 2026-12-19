import { useEffect, useMemo, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  BadgeCheck, GraduationCap, Landmark, Pencil, Plus, Save, ShieldCheck, Target, Trash2, Users, X,
} from 'lucide-react';
import {
  Alert, Badge, Button, Card, EmptyState, Input, Modal, Select, Spinner, Textarea, cn,
} from '../components/ui';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  CATEGORIES, CRITERIA_FIELDS, CRITERIA_OPERATORS, EDUCATION_LEVELS, SCHEME_CATEGORIES, formatINR,
} from '../services/catalog';

const PIE_COLORS = ['#7c4dff', '#38bdf8', '#a855f7', '#f59e0b'];

const blankScholarship = {
  name: '', department: '', scope: 'Central', amount: '', description: '', eligibilitySummary: '',
  officialUrl: '', maxIncome: '', closeDate: '', gender: 'Any', categories: [], educationLevels: [],
  documents: '', featured: false, verified: false, dataSource: '', criteria: [],
};

const blankScheme = {
  name: '', department: '', category: 'Social Welfare', scope: 'Central', description: '', benefits: '',
  eligibilitySummary: '', applicationProcess: '', officialUrl: '', documents: '', featured: false,
  verified: false, dataSource: '', criteria: [],
};

const emptyCriteria = { field: 'age', operator: 'gte', value: '', label: '', required: true };

export default function Admin() {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [schemes, setSchemes] = useState([]);

  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [st, u, sc, sg] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/scholarships'),
        api.get('/schemes'),
      ]);
      setStats(st);
      setUsers(u.users);
      setScholarships(sc.scholarships);
      setSchemes(sg.schemes);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = (type) => {
    setFormError('');
    setForm(type === 'scholarship' ? { ...blankScholarship } : { ...blankScheme });
    setModal({ type, mode: 'create', id: null });
  };

  const openEdit = async (type, id) => {
    setFormError('');
    try {
      const detail = await api.get(`/${type === 'scholarship' ? 'scholarships' : 'schemes'}/${id}`);
      const e = type === 'scholarship' ? detail.scholarship : detail.scheme;
      const base =
        type === 'scholarship'
          ? {
              name: e.name, department: e.department || '', scope: e.scope, amount: e.amount || '',
              description: e.description || '', eligibilitySummary: e.eligibilitySummary || '',
              officialUrl: e.officialUrl || '', maxIncome: e.maxIncome ?? '', closeDate: e.closeDate || '',
              gender: e.gender || 'Any', categories: e.categories || [], educationLevels: e.educationLevels || [],
              documents: (e.documents || []).join('\n'), featured: e.featured, verified: e.verified,
              dataSource: e.dataSource || '',
            }
          : {
              name: e.name, department: e.department || '', category: e.category || 'Social Welfare',
              scope: e.scope, description: e.description || '', benefits: e.benefits || '',
              eligibilitySummary: e.eligibilitySummary || '', applicationProcess: e.applicationProcess || '',
              officialUrl: e.officialUrl || '', documents: (e.documents || []).join('\n'),
              featured: e.featured, verified: e.verified, dataSource: e.dataSource || '',
            };
      base.criteria = (detail.criteria || []).map((c) => ({
        field: c.field,
        operator: c.operator,
        value: Array.isArray(c.value) ? c.value.join(', ') : String(c.value ?? ''),
        label: c.label,
        required: c.required,
      }));
      setForm(base);
      setModal({ type, mode: 'edit', id });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const updateForm = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const toggleArray = (key, value) => {
    setForm((f) => {
      const list = f[key] || [];
      return { ...f, [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] };
    });
  };

  const updateCriterion = (idx, key, value) => {
    setForm((f) => ({
      ...f,
      criteria: f.criteria.map((c, i) => (i === idx ? { ...c, [key]: value } : c)),
    }));
  };

  const addCriterion = () =>
    setForm((f) => ({ ...f, criteria: [...(f.criteria || []), { ...emptyCriteria }] }));

  const removeCriterion = (idx) =>
    setForm((f) => ({ ...f, criteria: f.criteria.filter((_, i) => i !== idx) }));

  const normalizeCriteria = (criteria) =>
    (criteria || []).map((c) => {
      let value = c.value;
      if (['in', 'not_in'].includes(c.operator)) {
        value = String(value)
          .split(',')
          .map((v) => v.trim())
          .filter(Boolean);
      } else if (['truthy', 'falsy'].includes(c.operator)) {
        value = true;
      }
      return { field: c.field, operator: c.operator, value, label: c.label || `${c.field} ${c.operator}`, required: c.required !== false };
    });

  const submitForm = async (e) => {
    e.preventDefault();
    if (!form.name?.trim()) {
      setFormError('A name is required.');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const type = modal.type;
      let payload;
      if (type === 'scholarship') {
        payload = {
          name: form.name,
          department: form.department,
          scope: form.scope,
          amount: form.amount,
          description: form.description,
          eligibilitySummary: form.eligibilitySummary,
          officialUrl: form.officialUrl,
          maxIncome: form.maxIncome === '' ? null : Number(form.maxIncome),
          closeDate: form.closeDate || null,
          gender: form.gender,
          categories: form.categories,
          educationLevels: form.educationLevels,
          documents: form.documents.split('\n').map((s) => s.trim()).filter(Boolean),
          featured: form.featured,
          verified: form.verified,
          dataSource: form.dataSource,
          criteria: normalizeCriteria(form.criteria),
        };
      } else {
        payload = {
          name: form.name,
          department: form.department,
          category: form.category,
          scope: form.scope,
          description: form.description,
          benefits: form.benefits,
          eligibilitySummary: form.eligibilitySummary,
          applicationProcess: form.applicationProcess,
          officialUrl: form.officialUrl,
          documents: form.documents.split('\n').map((s) => s.trim()).filter(Boolean),
          featured: form.featured,
          verified: form.verified,
          dataSource: form.dataSource,
          criteria: normalizeCriteria(form.criteria),
        };
      }

      if (modal.mode === 'create') {
        await api.post(`/admin/${type === 'scholarship' ? 'scholarships' : 'schemes'}`, payload);
        toast.success(`${type === 'scholarship' ? 'Scholarship' : 'Scheme'} created.`);
      } else {
        await api.put(`/admin/${type === 'scholarship' ? 'scholarships' : 'schemes'}/${modal.id}`, payload);
        toast.success(`${type === 'scholarship' ? 'Scholarship' : 'Scheme'} updated.`);
      }
      setModal(null);
      await loadAll();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeEntity = async (type, item) => {
    if (!window.confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/${type === 'scholarship' ? 'scholarships' : 'schemes'}/${item.id}`);
      toast.success('Deleted successfully.');
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const changeRole = async (user, role) => {
    try {
      await api.patch(`/admin/users/${user.id}/role`, { role });
      toast.success('Role updated.');
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeUser = async (user) => {
    if (!window.confirm(`Remove ${user.fullName}? This will delete their profile and saved items.`)) return;
    try {
      await api.delete(`/admin/users/${user.id}`);
      toast.success('User removed.');
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const scopePie = useMemo(() => stats?.charts?.scholarshipsByScope || [], [stats]);
  const categoryBars = useMemo(() => stats?.charts?.schemesByCategory || [], [stats]);
  const checkBars = useMemo(() => stats?.charts?.checksByDate || [], [stats]);

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-ink-500">
          <Spinner className="h-8 w-8" />
          <p className="text-sm">Loading admin console…</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'scholarships', label: 'Scholarships' },
    { key: 'schemes', label: 'Schemes' },
    { key: 'users', label: 'Users' },
  ];

  const t = stats?.totals || {};

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Badge variant="purple" className="mb-3"><ShieldCheck className="h-3 w-3" /> Administrator</Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink-900">Admin console</h1>
          <p className="mt-1 text-sm text-ink-600">Manage schemes, scholarships and platform users.</p>
        </div>
        <Button onClick={() => openCreate(tab === 'schemes' ? 'scheme' : 'scholarship')}>
          <Plus className="h-4 w-4" /> Add {tab === 'schemes' ? 'scheme' : 'scholarship'}
        </Button>
      </div>

      <div className="mt-6 flex gap-1.5 overflow-x-auto rounded-full border border-brand-100 bg-white/70 p-1 sm:w-fit">
        {tabs.map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              'whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition',
              tab === item.key ? 'bg-brand-gradient text-white shadow-soft' : 'text-ink-600 hover:bg-brand-50'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-6 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={GraduationCap} label="Scholarships" value={t.scholarships} tint="bg-brand-50 text-brand-600" />
            <StatCard icon={Landmark} label="Government schemes" value={t.schemes} tint="bg-sky-50 text-sky-600" />
            <StatCard icon={Users} label="Students" value={t.students} tint="bg-emerald-50 text-emerald-600" />
            <StatCard icon={Target} label="Checks run" value={t.checks} tint="bg-amber-50 text-amber-600" />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="font-display text-base font-bold text-ink-900">Schemes by category</h2>
              <div className="mt-3 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryBars} layout="vertical" margin={{ left: 10, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0ecff" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: '#655c88' }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 9, fill: '#655c88' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ebe7ff', fontSize: 12 }} />
                    <Bar dataKey="value" fill="#7c4dff" radius={[0, 8, 8, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="font-display text-base font-bold text-ink-900">Scholarships by scope</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={scopePie} dataKey="value" nameKey="name" innerRadius={44} outerRadius={74} paddingAngle={4}>
                        {scopePie.map((entry, i) => (
                          <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ebe7ff', fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col justify-center gap-2">
                  {scopePie.map((entry, i) => (
                    <div key={entry.name} className="flex items-center justify-between rounded-xl bg-brand-50/50 px-3 py-2 text-xs">
                      <span className="flex items-center gap-2 font-semibold text-ink-700">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                        {entry.name}
                      </span>
                      <span className="font-bold text-ink-900">{entry.value}</span>
                    </div>
                  ))}
                  <div className="mt-1 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" /> Verified scholarships</span>
                    <span className="font-bold text-emerald-800">{t.verifiedScholarships}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <Card className="p-5">
            <h2 className="font-display text-base font-bold text-ink-900">Eligibility checks over time</h2>
            {checkBars.length ? (
              <div className="mt-3 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={checkBars} margin={{ left: -20, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0ecff" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#655c88' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#655c88' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ebe7ff', fontSize: 12 }} />
                    <Bar dataKey="value" fill="#38bdf8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-brand-100 p-6 text-center text-sm text-ink-500">
                No eligibility checks recorded yet.
              </p>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-base font-bold text-ink-900">Recent registrations</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[500px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-ink-400">
                    <th className="pb-2 font-semibold">Name</th>
                    <th className="pb-2 font-semibold">Email</th>
                    <th className="pb-2 font-semibold">Role</th>
                    <th className="pb-2 font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.slice(0, 5).map((u) => (
                    <tr key={u.id} className="border-t border-brand-50">
                      <td className="py-2.5 font-semibold text-ink-800">{u.fullName}</td>
                      <td className="py-2.5 text-ink-500">{u.email}</td>
                      <td className="py-2.5"><Badge variant={u.role === 'admin' ? 'purple' : 'brand'}>{u.role}</Badge></td>
                      <td className="py-2.5 text-ink-500">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'scholarships' && (
        <Card className="mt-6 overflow-hidden p-0">
          <EntityTable
            type="scholarship"
            items={scholarships}
            onEdit={(id) => openEdit('scholarship', id)}
            onDelete={(item) => removeEntity('scholarship', item)}
            onAdd={() => openCreate('scholarship')}
          />
        </Card>
      )}

      {tab === 'schemes' && (
        <Card className="mt-6 overflow-hidden p-0">
          <EntityTable
            type="scheme"
            items={schemes}
            onEdit={(id) => openEdit('scheme', id)}
            onDelete={(item) => removeEntity('scheme', item)}
            onAdd={() => openCreate('scheme')}
          />
        </Card>
      )}

      {tab === 'users' && (
        <Card className="mt-6 overflow-hidden p-0">
          <div className="flex items-center justify-between p-5">
            <h2 className="font-display text-base font-bold text-ink-900">Platform users</h2>
            <Badge variant="neutral">{users.length} total</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-brand-50/50">
                <tr className="text-left text-xs uppercase tracking-wide text-ink-400">
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 font-semibold">Contact</th>
                  <th className="px-5 py-3 font-semibold">Profile</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-brand-50">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-ink-800">{u.fullName}</p>
                      <p className="text-xs text-ink-400">Joined {new Date(u.createdAt).toLocaleDateString('en-IN')}</p>
                    </td>
                    <td className="px-5 py-3 text-ink-600">
                      <p>{u.email}</p>
                      <p className="text-xs text-ink-400">{u.mobile || '—'}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-ink-500">
                      {u.educationLevel || '—'} · {u.category || '—'}
                      <br />
                      {u.state || '—'}
                    </td>
                    <td className="px-5 py-3"><Badge variant={u.role === 'admin' ? 'purple' : 'brand'}>{u.role}</Badge></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => changeRole(u, u.role === 'admin' ? 'student' : 'admin')}
                          className="rounded-full border border-brand-200 px-3 py-1.5 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
                        >
                          {u.role === 'admin' ? 'Make student' : 'Make admin'}
                        </button>
                        <button
                          onClick={() => removeUser(u)}
                          className="rounded-full p-2 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Remove ${u.fullName}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        wide
        title={`${modal?.mode === 'edit' ? 'Edit' : 'Add'} ${modal?.type || ''}`}
      >
        {modal && (
          <form onSubmit={submitForm} className="space-y-4">
            {formError && <Alert variant="danger">{formError}</Alert>}

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Name" value={form.name} onChange={(e) => updateForm('name', e.target.value)} required className="sm:col-span-2" />
              <Input label="Department" value={form.department} onChange={(e) => updateForm('department', e.target.value)} />
              <Select
                label="Scope"
                value={form.scope}
                onChange={(e) => updateForm('scope', e.target.value)}
                options={[{ value: 'Central', label: 'Central' }, { value: 'Karnataka', label: 'Karnataka' }]}
              />
              {modal.type === 'scholarship' ? (
                <>
                  <Input label="Amount / benefit" value={form.amount} onChange={(e) => updateForm('amount', e.target.value)} />
                  <Input label="Max family income (₹)" type="number" value={form.maxIncome} onChange={(e) => updateForm('maxIncome', e.target.value)} />
                  <Input label="Application closing date" type="date" value={form.closeDate} onChange={(e) => updateForm('closeDate', e.target.value)} />
                  <Select label="Gender" value={form.gender} onChange={(e) => updateForm('gender', e.target.value)} options={['Any', 'Male', 'Female', 'Other']} />
                </>
              ) : (
                <Select label="Category" value={form.category} onChange={(e) => updateForm('category', e.target.value)} options={SCHEME_CATEGORIES} />
              )}
              <Input label="Official URL" value={form.officialUrl} onChange={(e) => updateForm('officialUrl', e.target.value)} placeholder="https://…" className="sm:col-span-2" />
            </div>

            <Textarea label="Description" value={form.description} onChange={(e) => updateForm('description', e.target.value)} />
            {modal.type === 'scholarship' ? (
              <Textarea label="Eligibility summary" value={form.eligibilitySummary} onChange={(e) => updateForm('eligibilitySummary', e.target.value)} />
            ) : (
              <>
                <Textarea label="Benefits" value={form.benefits} onChange={(e) => updateForm('benefits', e.target.value)} />
                <Textarea label="Eligibility summary" value={form.eligibilitySummary} onChange={(e) => updateForm('eligibilitySummary', e.target.value)} />
                <Textarea label="Application process" value={form.applicationProcess} onChange={(e) => updateForm('applicationProcess', e.target.value)} />
              </>
            )}

            {modal.type === 'scholarship' && (
              <>
                <div>
                  <p className="label-base">Categories</p>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => toggleArray('categories', cat)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                          form.categories?.includes(cat) ? 'border-brand-400 bg-brand-100 text-brand-700' : 'border-brand-100 text-ink-600'
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="label-base">Education levels</p>
                  <div className="flex flex-wrap gap-2">
                    {EDUCATION_LEVELS.map((lvl) => (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => toggleArray('educationLevels', lvl)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                          form.educationLevels?.includes(lvl) ? 'border-brand-400 bg-brand-100 text-brand-700' : 'border-brand-100 text-ink-600'
                        )}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <Textarea
              label="Required documents (one per line)"
              value={form.documents}
              onChange={(e) => updateForm('documents', e.target.value)}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Data source note" value={form.dataSource} onChange={(e) => updateForm('dataSource', e.target.value)} hint="e.g. Demonstration data — verify on official portal." />
              <div className="flex items-end gap-4">
                <label className="flex items-center gap-2 text-sm font-semibold text-ink-700">
                  <input type="checkbox" checked={!!form.featured} onChange={(e) => updateForm('featured', e.target.checked)} className="h-4 w-4 rounded text-brand-600" />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-ink-700">
                  <input type="checkbox" checked={!!form.verified} onChange={(e) => updateForm('verified', e.target.checked)} className="h-4 w-4 rounded text-brand-600" />
                  Verified
                </label>
              </div>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Eligibility criteria</p>
                <button type="button" onClick={addCriterion} className="flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline">
                  <Plus className="h-3.5 w-3.5" /> Add condition
                </button>
              </div>
              <div className="mt-3 space-y-2">
                {(form.criteria || []).length === 0 && (
                  <p className="text-xs text-ink-500">No conditions yet. Add at least one for matching to work.</p>
                )}
                {(form.criteria || []).map((c, idx) => (
                  <div key={idx} className="grid gap-2 rounded-xl border border-brand-100 bg-white p-2.5 sm:grid-cols-12">
                    <Select label="" value={c.field} onChange={(e) => updateCriterion(idx, 'field', e.target.value)} options={CRITERIA_FIELDS} className="sm:col-span-2" aria-label="Criterion field" />
                    <Select label="" value={c.operator} onChange={(e) => updateCriterion(idx, 'operator', e.target.value)} options={CRITERIA_OPERATORS} className="sm:col-span-2" aria-label="Criterion operator" />
                    <Input label="" value={c.value} onChange={(e) => updateCriterion(idx, 'value', e.target.value)} placeholder="Value" className="sm:col-span-2" aria-label="Criterion value" />
                    <Input label="" value={c.label} onChange={(e) => updateCriterion(idx, 'label', e.target.value)} placeholder="Human-readable label" className="sm:col-span-3" aria-label="Criterion label" />
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-ink-600 sm:col-span-1">
                      <input type="checkbox" checked={c.required} onChange={(e) => updateCriterion(idx, 'required', e.target.checked)} className="h-3.5 w-3.5 rounded text-brand-600" />
                      Req
                    </label>
                    <button type="button" onClick={() => removeCriterion(idx)} className="flex items-center justify-center rounded-lg text-ink-400 hover:bg-rose-50 hover:text-rose-600 sm:col-span-1" aria-label="Remove condition">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-brand-50 pt-4">
              <Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancel</Button>
              <Button type="submit" loading={saving}>
                <Save className="h-4 w-4" /> Save
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, tint }) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <span className={cn('flex h-11 w-11 items-center justify-center rounded-2xl', tint)}>
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="font-display text-2xl font-extrabold text-ink-900">{value ?? 0}</p>
        <p className="text-xs font-semibold text-ink-500">{label}</p>
      </div>
    </Card>
  );
}

function EntityTable({ type, items, onEdit, onDelete, onAdd }) {
  return (
    <>
      <div className="flex items-center justify-between p-5">
        <h2 className="font-display text-base font-bold text-ink-900">
          {type === 'scholarship' ? 'Scholarships' : 'Government schemes'}
        </h2>
        <div className="flex items-center gap-2">
          <Badge variant="neutral">{items.length} total</Badge>
          <Button size="sm" onClick={onAdd}><Plus className="h-3.5 w-3.5" /> Add</Button>
        </div>
      </div>
      {items.length === 0 ? (
        <div className="p-5 pt-0">
          <EmptyState icon={type === 'scholarship' ? GraduationCap : Landmark} title="Nothing here yet" description="Add your first entry to get started." />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-brand-50/50">
              <tr className="text-left text-xs uppercase tracking-wide text-ink-400">
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Department</th>
                <th className="px-5 py-3 font-semibold">Scope</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-brand-50">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-ink-800">{item.name}</p>
                    {type === 'scholarship' && <p className="text-xs text-ink-400">{item.amount || 'Amount not set'}</p>}
                  </td>
                  <td className="max-w-[220px] truncate px-5 py-3 text-ink-500">{item.department || '—'}</td>
                  <td className="px-5 py-3"><Badge variant={item.scope === 'Karnataka' ? 'purple' : 'brand'}>{item.scope}</Badge></td>
                  <td className="px-5 py-3">
                    <Badge variant={item.verified ? 'success' : 'warning'}>{item.verified ? 'Verified' : 'Demo'}</Badge>
                    {item.featured && <Badge variant="info" className="ml-1">Featured</Badge>}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => onEdit(item.id)} className="rounded-lg p-2 text-ink-500 transition hover:bg-brand-50 hover:text-brand-700" aria-label={`Edit ${item.name}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => onDelete(item)} className="rounded-lg p-2 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Delete ${item.name}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
