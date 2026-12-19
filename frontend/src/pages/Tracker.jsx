import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock, ClipboardList, ExternalLink, GraduationCap, Landmark,
  ListChecks, Lock, Pencil, Plus, Trash2,
} from 'lucide-react';
import {
  Alert, Badge, Button, Card, EmptyState, Input, Select, Spinner, Textarea, buttonClasses,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

import { formatDate } from '../services/catalog';
const MANUAL_KEY = 'scholarly_manual_tracker';

const STATUSES = [
  { value: 'active', label: 'Not started' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const TYPES = [
  { value: 'scholarship', label: 'Scholarship' },
  { value: 'scheme', label: 'Scheme' },
  { value: 'other', label: 'Other' },
];

const EMPTY_FORM = {
  name: '', type: 'scholarship', officialUrl: '', deadline: '', status: 'active', notes: '',
};

function statusLabel(value) {
  return STATUSES.find((s) => s.value === value)?.label || 'Not started';
}

function statusVariant(value) {
  if (value === 'approved') return 'success';
  if (value === 'rejected') return 'danger';
  if (value === 'submitted') return 'brand';
  if (value === 'in_progress') return 'info';
  return 'neutral';
}

function readManual() {
  try {
    const raw = localStorage.getItem(MANUAL_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => x && x.id) : [];
  } catch {
    return [];
  }
}

export default function Tracker() {
  const { user } = useAuth();
  const toast = useToast();
  const [reminders, setReminders] = useState([]);
  const [loadingReminders, setLoadingReminders] = useState(false);
  const [manual, setManual] = useState([]);
  const [loadingManual, setLoadingManual] = useState(false);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (!user) {
      setManual(readManual());
      return undefined;
    }
    let active = true;
    setLoadingManual(true);
    api
      .get('/tracker')
      .then((d) => active && setManual(d.entries || []))
      .catch((err) => active && toast.error(err.message))
      .finally(() => active && setLoadingManual(false));
    return () => {
      active = false;
    };
  }, [user, toast]);

  useEffect(() => {
    if (!user) {
      setReminders([]);
      return undefined;
    }
    let active = true;
    setLoadingReminders(true);
    api
      .get('/reminders')
      .then((d) => active && setReminders(d.reminders || []))
      .catch((err) => active && toast.error(err.message))
      .finally(() => active && setLoadingReminders(false));
    return () => {
      active = false;
    };
  }, [user, toast]);

  const changeStatus = async (id, status) => {
    try {
      const res = await api.patch(`/reminders/${id}`, { status });
      setReminders((rs) => res.reminders || rs.map((r) => (r.id === id ? { ...r, status } : r)));
      toast.success('Status updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const deleteReminder = async (id) => {
    try {
      const res = await api.delete(`/reminders/${id}`);
      setReminders(res.reminders || []);
      toast.success('Reminder removed.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const persistGuests = (items) => {
    try {
      localStorage.setItem(MANUAL_KEY, JSON.stringify(items));
      return true;
    } catch {
      toast.error('Could not save to this device.');
      return false;
    }
  };

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const saveManual = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Please enter a name for this entry.');
      return;
    }
    const payload = {
      name: form.name.trim(),
      type: form.type,
      officialUrl: form.officialUrl.trim(),
      deadline: form.deadline,
      status: form.status,
      notes: form.notes.trim(),
    };

    if (user) {
      try {
        const res = editingId
          ? await api.put(`/tracker/${editingId}`, payload)
          : await api.post('/tracker', payload);
        setManual((items) => (
          editingId ? items.map((item) => (item.id === editingId ? res.entry : item)) : [res.entry, ...items]
        ));
        toast.success(res.message || (editingId ? 'Entry updated.' : 'Entry added.'));
      } catch (err) {
        toast.error(err.message);
        return;
      }
    } else {
      const entry = {
        ...payload,
        id: editingId || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      };
      const next = editingId ? manual.map((m) => (m.id === editingId ? entry : m)) : [entry, ...manual];
      if (!persistGuests(next)) return;
      setManual(next);
      toast.success(editingId ? 'Entry updated.' : 'Entry added.');
    }

    setForm({ ...EMPTY_FORM });
    setEditingId(null);
  };

  const editManual = (entry) => {
    setForm({
      name: entry.name || '',
      type: entry.type || 'other',
      officialUrl: entry.officialUrl || '',
      deadline: entry.deadline || '',
      status: entry.status || 'active',
      notes: entry.notes || '',
    });
    setEditingId(entry.id);
  };

  const cancelEdit = () => {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
  };

  const removeManual = async (id) => {
    if (user) {
      try {
        const res = await api.delete(`/tracker/${id}`);
        setManual(res.entries || []);
        toast.success('Entry removed.');
      } catch (err) {
        toast.error(err.message);
        return;
      }
    } else {
      const next = manual.filter((m) => m.id !== id);
      if (!persistGuests(next)) return;
      setManual(next);
      toast.success('Entry removed.');
    }
    if (editingId === id) cancelEdit();
  };

  const changeManualStatus = async (id, status) => {
    if (user) {
      try {
        const res = await api.put(`/tracker/${id}`, { status });
        setManual((items) => items.map((item) => (item.id === id ? res.entry : item)));
        toast.success('Status updated.');
      } catch (err) {
        toast.error(err.message);
      }
      return;
    }
    const next = manual.map((m) => (m.id === id ? { ...m, status } : m));
    if (!persistGuests(next)) return;
    setManual(next);
    toast.success('Status updated.');
  };

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-6xl">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-500">Your private checklist</p>
          <h1 className="mt-1 flex items-center gap-2 font-display text-3xl font-extrabold text-ink-900">
            <ListChecks className="h-7 w-7 text-brand-500" /> Application tracker
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
            A private, user-entered checklist for the opportunities you are pursuing. Note dates and progress at
            your own pace — nothing here is sent to a department.
          </p>
        </div>

        <Alert variant="warning" className="mt-5" title="This is not an application">
          Status tracking does not submit applications or change any official record. Final decisions are made by
          the respective departments. Always confirm deadlines and outcomes on the official portal.
        </Alert>

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink-900">
                <CalendarClock className="h-5 w-5 text-brand-500" /> Saved reminders
              </h2>
              <p className="mt-1 text-sm text-ink-500">Reminders you set from scholarship and scheme pages.</p>
            </div>
            {user && <Badge variant="brand">{reminders.length} tracked</Badge>}
          </div>

          <div className="mt-4">
            {!user ? (
              <Card className="p-6">
                <EmptyState
                  icon={Lock}
                  title="Log in to see your reminders"
                  description="Sign in to sync reminders you set on scholarship and scheme pages."
                  action={<Link to="/login" className={buttonClasses('primary', 'md')}>Log in</Link>}
                />
              </Card>
            ) : loadingReminders ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-ink-500">
                <Spinner className="h-5 w-5" /> Loading your reminders…
              </div>
            ) : reminders.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {reminders.map((r) => (
                  <Card key={r.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                          {r.type === 'scholarship' ? <GraduationCap className="h-5 w-5" /> : <Landmark className="h-5 w-5" />}
                        </span>
                        <div className="min-w-0">
                          {r.entityId ? (
                            <Link
                              to={r.type === 'scholarship' ? `/scholarships/${r.entityId}` : `/schemes/${r.entityId}`}
                              className="block truncate font-display text-base font-bold text-ink-900 hover:text-brand-700"
                            >
                              {r.entityName}
                            </Link>
                          ) : (
                            <p className="truncate font-display text-base font-bold text-ink-900">{r.entityName}</p>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge variant={r.type === 'scheme' ? 'info' : 'brand'}>{r.type}</Badge>
                            <Badge variant={statusVariant(r.status)}>{statusLabel(r.status)}</Badge>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteReminder(r.id)}
                        className="rounded-full p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${r.entityName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-500">
                      <span>Reminder: <strong className="font-semibold text-ink-700">{formatDate(r.remindOn) || 'Not set'}</strong></span>
                      <span>Closes: <strong className="font-semibold text-ink-700">{formatDate(r.closeDate) || 'Not set'}</strong></span>
                    </div>
                    {r.note && <p className="mt-2 rounded-xl bg-brand-50/60 px-3 py-2 text-xs leading-relaxed text-ink-600">{r.note}</p>}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-50 pt-4">
                      <Select
                        aria-label={`Status for ${r.entityName}`}
                        value={r.status || 'active'}
                        options={STATUSES}
                        onChange={(e) => changeStatus(r.id, e.target.value)}
                        className="min-w-[170px]"
                      />
                      {r.officialUrl && (
                        <a
                          href={r.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                        >
                          Official link <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="No reminders yet"
                description="Open a scholarship or scheme and set a reminder to track it here."
                action={(
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link to="/scholarships" className={buttonClasses('primary', 'md')}>Scholarships</Link>
                    <Link to="/schemes" className={buttonClasses('secondary', 'md')}>Schemes</Link>
                  </div>
                )}
              />
            )}
          </div>
        </section>

        <section className="mt-10">
          <div>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink-900">
              <ClipboardList className="h-5 w-5 text-brand-500" /> Manual entries
            </h2>
            <p className="mt-1 text-sm text-ink-500">For applications you want to track outside the listings.</p>
          </div>

          <div className="mt-4 grid gap-5 lg:grid-cols-[340px_1fr]">
            <Card className="h-fit p-5">
              <h3 className="font-display text-base font-bold text-ink-900">{editingId ? 'Edit entry' : 'Add an entry'}</h3>
              <p className="mt-1 text-xs text-ink-500">
                {user ? 'Saved to your account.' : 'Saved only on this device.'}
              </p>
              <form onSubmit={saveManual} className="mt-4 space-y-3">
                <Input label="Name" value={form.name} onChange={setField('name')} placeholder="e.g. College scholarship" required />
                <Select label="Type" value={form.type} onChange={setField('type')} options={TYPES} />
                <Input label="Official URL" type="url" value={form.officialUrl} onChange={setField('officialUrl')} placeholder="https://…" />
                <Input label="Deadline" type="date" value={form.deadline} onChange={setField('deadline')} />
                <Select label="Status" value={form.status} onChange={setField('status')} options={STATUSES} />
                <Textarea label="Notes" value={form.notes} onChange={setField('notes')} placeholder="Documents needed, follow-up dates…" />
                <div className="flex gap-2">
                  <Button type="submit" size="sm" className="flex-1">
                    <Plus className="h-4 w-4" /> {editingId ? 'Save changes' : 'Add entry'}
                  </Button>
                  {editingId && (
                    <Button type="button" variant="secondary" size="sm" onClick={cancelEdit}>Cancel</Button>
                  )}
                </div>
              </form>
            </Card>

            <div>
              {manual.length ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {manual.map((m) => (
                    <Card key={m.id} className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                            {m.type === 'scheme' ? <Landmark className="h-5 w-5" /> : <GraduationCap className="h-5 w-5" />}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-display text-base font-bold text-ink-900">{m.name}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <Badge variant={m.type === 'scheme' ? 'info' : m.type === 'other' ? 'neutral' : 'brand'}>{m.type}</Badge>
                              <Badge variant={statusVariant(m.status)}>{statusLabel(m.status)}</Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <button
                            onClick={() => editManual(m)}
                            className="rounded-full p-1.5 text-ink-400 transition hover:bg-brand-50 hover:text-brand-700"
                            aria-label={`Edit ${m.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => removeManual(m.id)}
                            className="rounded-full p-1.5 text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Remove ${m.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-500">
                        <span>Deadline: <strong className="font-semibold text-ink-700">{formatDate(m.deadline) || 'Not set'}</strong></span>
                      </div>
                      {m.notes && <p className="mt-2 rounded-xl bg-brand-50/60 px-3 py-2 text-xs leading-relaxed text-ink-600">{m.notes}</p>}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-50 pt-4">
                        <Select
                          aria-label={`Status for ${m.name}`}
                          value={m.status || 'active'}
                          options={STATUSES}
                          onChange={(e) => changeManualStatus(m.id, e.target.value)}
                          className="min-w-[170px]"
                        />
                        {m.officialUrl && (
                          <a
                            href={m.officialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                          >
                            Official link <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={ClipboardList}
                  title="No manual entries yet"
                  description="Add an application you want to track on this device."
                />
              )}
            </div>
          </div>

          <Alert variant="info" className="mt-5" title="About manual entries">
            {user
              ? 'These entries are stored in your account. They are private to you and are not submitted to any department.'
              : 'These entries stay on this device only. Log in to sync them to your account across browsers.'}
          </Alert>
        </section>
      </div>
    </div>
  );
}
