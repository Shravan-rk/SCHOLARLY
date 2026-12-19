import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, GraduationCap, Save, UserRound, Wallet, ClipboardList } from 'lucide-react';
import {
  Button, Card, Input, ProgressRing, Select, Spinner, cn, buttonClasses,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  ACADEMIC_STATUS, CATEGORIES, EDUCATION_LEVELS, FARMER_STATUS, GENDERS, OCCUPATIONS,
  RESIDENCE_TYPES, SPECIAL_CATEGORIES, STATES, STUDENT_STATUS,
} from '../services/catalog';

const EMPTY = {
  age: '', gender: '', state: '', district: '', category: '',
  educationLevel: '', courseName: '', collegeName: '', academicYear: '',
  previousPercentage: '', academicStatus: '', annualIncome: '',
  parentOccupation: '', occupation: '', studentStatus: '', farmerStatus: '',
  residence: '', disability: false, specialCategories: [],
};

function withBlank(options) {
  return [{ value: '', label: 'Select…' }, ...options.map((o) => ({ value: o, label: o }))];
}

export default function Profile() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ ...EMPTY });
  const [completion, setCompletion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get('/profile')
      .then(({ profile, completion: c }) => {
        if (!active) return;
        setCompletion(c || 0);
        if (profile) {
          setForm({
            age: profile.age ?? '',
            gender: profile.gender || '',
            state: profile.state || '',
            district: profile.district || '',
            category: profile.category || '',
            educationLevel: profile.educationLevel || '',
            courseName: profile.courseName || '',
            collegeName: profile.collegeName || '',
            academicYear: profile.academicYear || '',
            previousPercentage: profile.previousPercentage ?? '',
            academicStatus: profile.academicStatus || '',
            annualIncome: profile.annualIncome ?? '',
            parentOccupation: profile.parentOccupation || '',
            occupation: profile.occupation || '',
            studentStatus: profile.studentStatus || '',
            farmerStatus: profile.farmerStatus || '',
            residence: profile.residence || '',
            disability: !!profile.disability,
            specialCategories: profile.specialCategories || [],
          });
        }
      })
      .catch(() => toast.error('Could not load your profile.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const toggleSpecial = (cat) => {
    setForm((f) => ({
      ...f,
      specialCategories: f.specialCategories.includes(cat)
        ? f.specialCategories.filter((c) => c !== cat)
        : [...f.specialCategories, cat],
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        age: form.age === '' ? null : Number(form.age),
        previousPercentage: form.previousPercentage === '' ? null : Number(form.previousPercentage),
        annualIncome: form.annualIncome === '' ? null : Number(form.annualIncome),
      };
      const data = await api.put('/profile', payload);
      setCompletion(data.completion);
      toast.success('Profile saved successfully.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-16">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-3 text-ink-500">
          <Spinner className="h-8 w-8" />
          <p className="text-sm">Loading your profile…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand-500">Account settings</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-ink-900">My profile</h1>
          <p className="mt-1 text-sm text-ink-600">Keep your details updated for accurate eligibility matching.</p>
        </div>
        <Link to="/eligibility" className={buttonClasses('secondary', 'md')}>Check eligibility with this profile</Link>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_300px]">
        <form onSubmit={onSubmit} className="space-y-5">
          <Card className="p-5 sm:p-6">
            <SectionHeader icon={UserRound} title="Personal information" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Full name" value={user?.fullName || ''} readOnly hint="Managed by your account." />
              <Input label="Email" value={user?.email || ''} readOnly />
              <Input label="Age" type="number" min="1" max="110" value={form.age} onChange={set('age')} placeholder="e.g. 20" />
              <Select label="Gender" value={form.gender} onChange={set('gender')} options={withBlank(GENDERS)} />
              <Select label="Category" value={form.category} onChange={set('category')} options={withBlank(CATEGORIES)} />
              <Select label="State" value={form.state} onChange={set('state')} options={withBlank(STATES)} />
              <Input label="District" value={form.district} onChange={set('district')} placeholder="e.g. Bengaluru Urban" className="sm:col-span-2" />
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionHeader icon={GraduationCap} title="Educational information" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Select label="Education level" value={form.educationLevel} onChange={set('educationLevel')} options={withBlank(EDUCATION_LEVELS)} />
              <Input label="Course name" value={form.courseName} onChange={set('courseName')} placeholder="e.g. B.E. Computer Science" />
              <Input label="College / University" value={form.collegeName} onChange={set('collegeName')} placeholder="Institution name" className="sm:col-span-2" />
              <Input label="Academic year" value={form.academicYear} onChange={set('academicYear')} placeholder="e.g. 2nd Year" />
              <Input label="Previous percentage" type="number" min="0" max="100" step="0.01" value={form.previousPercentage} onChange={set('previousPercentage')} placeholder="e.g. 82" />
              <Select label="Academic status" value={form.academicStatus} onChange={set('academicStatus')} options={withBlank(ACADEMIC_STATUS)} />
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionHeader icon={Wallet} title="Financial information" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input label="Annual family income (₹)" type="number" min="0" step="1000" value={form.annualIncome} onChange={set('annualIncome')} placeholder="e.g. 250000" />
              <Select label="Parent / guardian occupation" value={form.parentOccupation} onChange={set('parentOccupation')} options={withBlank(OCCUPATIONS)} />
              <Select label="Your occupation" value={form.occupation} onChange={set('occupation')} options={withBlank(OCCUPATIONS)} />
              <Select label="Student status" value={form.studentStatus} onChange={set('studentStatus')} options={withBlank(STUDENT_STATUS)} />
              <Select label="Farmer status" value={form.farmerStatus} onChange={set('farmerStatus')} options={withBlank(FARMER_STATUS)} />
              <div className="sm:col-span-2">
                <label className="label-base">Residence type</label>
                <div className="grid grid-cols-2 gap-3">
                  {RESIDENCE_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, residence: type }))}
                      className={cn(
                        'rounded-2xl border px-4 py-3 text-sm font-semibold transition',
                        form.residence === type
                          ? 'border-brand-400 bg-brand-50 text-brand-700 ring-2 ring-brand-100'
                          : 'border-brand-100 bg-white text-ink-600 hover:border-brand-300'
                      )}
                    >
                      {type} area
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <SectionHeader icon={ClipboardList} title="Additional information" />
            <div className="mt-4 space-y-4">
              <label className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
                <input
                  type="checkbox"
                  checked={form.disability}
                  onChange={set('disability')}
                  className="mt-0.5 h-4 w-4 rounded border-brand-300 text-brand-600 focus:ring-brand-400"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink-800">I have a specified disability</span>
                  <span className="mt-0.5 block text-xs text-ink-500">Unlocks disability-specific scholarships.</span>
                </span>
              </label>
              <div>
                <p className="label-base">Special eligibility categories</p>
                <div className="flex flex-wrap gap-2">
                  {SPECIAL_CATEGORIES.map((cat) => {
                    const active = form.specialCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => toggleSpecial(cat)}
                        className={cn(
                          'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                          active
                            ? 'border-brand-400 bg-brand-100 text-brand-700'
                            : 'border-brand-100 bg-white text-ink-600 hover:border-brand-300'
                        )}
                      >
                        {active && <Check className="mr-1 inline h-3 w-3" />}
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" loading={saving} size="lg">
              <Save className="h-4 w-4" /> Save profile
            </Button>
          </div>
        </form>

        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <Card className="p-5 text-center">
            <h2 className="font-display text-base font-bold text-ink-900">Profile completion</h2>
            <div className="my-4">
              <ProgressRing value={completion} size={120} stroke={10} />
            </div>
            <p className="text-xs leading-relaxed text-ink-500">
              A complete profile improves the accuracy of your eligibility matches.
            </p>
            <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/50 p-3 text-left">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-500">Privacy</p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
                Your profile is used only to compute eligibility matches and is never shared with third parties.
              </p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-brand-50 pb-3">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        <Icon className="h-4 w-4" />
      </span>
      <h2 className="font-display text-base font-bold text-ink-900">{title}</h2>
    </div>
  );
}
