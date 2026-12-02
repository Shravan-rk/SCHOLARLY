import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, Check, ClipboardList, GraduationCap, Info, Lock,
  Sparkles, UserRound, Wallet,
} from 'lucide-react';
import { Alert, Badge, Button, Card, Input, Select, Spinner, cn } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import {
  ACADEMIC_STATUS, CATEGORIES, EDUCATION_LEVELS, GENDERS, OCCUPATIONS, RESIDENCE_TYPES, STATES,
} from '../lib/constants';

const STEPS = [
  { id: 1, title: 'Personal', icon: UserRound, desc: 'Who you are' },
  { id: 2, title: 'Education', icon: GraduationCap, desc: 'What you study' },
  { id: 3, title: 'Financial', icon: Wallet, desc: 'Household details' },
  { id: 4, title: 'Additional', icon: ClipboardList, desc: 'Special categories' },
];

const SPECIAL_CATEGORIES = [
  'Single girl child',
  'First generation learner',
  'Ex-serviceman ward',
  "Farmer's child",
  'Minority community member',
  'Orphan / destitute',
];

const EMPTY_FORM = {
  name: '',
  age: '',
  gender: '',
  state: '',
  district: '',
  category: '',
  educationLevel: '',
  courseName: '',
  collegeName: '',
  academicYear: '',
  previousPercentage: '',
  academicStatus: '',
  annualIncome: '',
  parentOccupation: '',
  residence: '',
  disability: false,
  specialCategories: [],
};

function withBlank(options) {
  return [{ value: '', label: 'Select…' }, ...options.map((o) => ({ value: o, label: o }))];
}

export default function Eligibility() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [prefilling, setPrefilling] = useState(!!user);

  useEffect(() => {
    if (!user) {
      setPrefilling(false);
      return;
    }
    let active = true;
    api
      .get('/profile')
      .then(({ profile }) => {
        if (!active || !profile) return;
        setForm((f) => ({
          ...f,
          name: user.fullName || '',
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
          residence: profile.residence || '',
          disability: !!profile.disability,
          specialCategories: profile.specialCategories || [],
        }));
      })
      .catch(() => {})
      .finally(() => active && setPrefilling(false));
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      setForm((f) => ({ ...f, name: f.name || '' }));
    }
  }, [user]);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const toggleSpecial = (value) => {
    setForm((f) => {
      const has = f.specialCategories.includes(value);
      return {
        ...f,
        specialCategories: has
          ? f.specialCategories.filter((s) => s !== value)
          : [...f.specialCategories, value],
      };
    });
  };

  const validateStep = (s) => {
    const er = {};
    if (s === 1) {
      if (!form.name.trim()) er.name = 'Please enter your name.';
      if (!form.age || Number(form.age) < 1 || Number(form.age) > 110) er.age = 'Enter an age between 1 and 110.';
      if (!form.gender) er.gender = 'Select your gender.';
      if (!form.state) er.state = 'Select your state.';
      if (!form.district.trim()) er.district = 'Enter your district.';
      if (!form.category) er.category = 'Select your category.';
    }
    if (s === 2) {
      if (!form.educationLevel) er.educationLevel = 'Select your current education level.';
      if (!form.courseName.trim()) er.courseName = 'Enter your course name.';
      if (!form.collegeName.trim()) er.collegeName = 'Enter your college or university.';
      if (!form.academicYear.trim()) er.academicYear = 'Enter your current academic year.';
      if (form.previousPercentage === '' || Number(form.previousPercentage) < 0 || Number(form.previousPercentage) > 100)
        er.previousPercentage = 'Enter a percentage between 0 and 100.';
      if (!form.academicStatus) er.academicStatus = 'Select your academic status.';
    }
    if (s === 3) {
      if (form.annualIncome === '' || Number(form.annualIncome) < 0) er.annualIncome = 'Enter your annual family income.';
      if (!form.parentOccupation) er.parentOccupation = "Select your parent/guardian's occupation.";
      if (!form.residence) er.residence = 'Select your residence type.';
    }
    return er;
  };

  const goNext = () => {
    const er = validateStep(step);
    if (Object.keys(er).length) {
      setErrors(er);
      toast.error('Please complete the highlighted fields.');
      return;
    }
    setErrors({});
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async () => {
    let firstInvalid = null;
    for (const s of [1, 2, 3]) {
      const er = validateStep(s);
      if (Object.keys(er).length) {
        firstInvalid = { step: s, er };
        break;
      }
    }
    if (firstInvalid) {
      setStep(firstInvalid.step);
      setErrors(firstInvalid.er);
      toast.error('Some details are missing. Please review the earlier steps.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        previousPercentage: Number(form.previousPercentage),
        annualIncome: Number(form.annualIncome),
      };
      const result = await api.post('/eligibility/check', { profile: payload });
      try {
        sessionStorage.setItem('scholarly_result', JSON.stringify(result));
      } catch {
        /* ignore */
      }
      toast.success('Analysis complete! Here are your matches.');
      navigate('/results');
    } catch (err) {
      toast.error(err.message);
      setSubmitting(false);
    }
  };

  const progress = Math.round(((step - 1) / 4) * 100);

  const reviewItems = useMemo(
    () => [
      { label: 'Name', value: form.name },
      { label: 'Age', value: form.age },
      { label: 'Category', value: form.category },
      { label: 'State', value: form.state },
      { label: 'Education', value: form.educationLevel },
      { label: 'Course', value: form.courseName },
      { label: 'Previous %', value: form.previousPercentage },
      { label: 'Family income', value: form.annualIncome ? `₹${Number(form.annualIncome).toLocaleString('en-IN')}` : '' },
      { label: 'Occupation', value: form.parentOccupation },
      { label: 'Residence', value: form.residence },
    ],
    [form]
  );

  if (prefilling) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-ink-500">
          <Spinner className="h-8 w-8" />
          <p className="text-sm font-medium">Loading your saved profile…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <Badge variant="brand" className="mb-3"><Sparkles className="h-3 w-3" /> Smart eligibility checker</Badge>
          <h1 className="font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">Let's find your matches</h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
            Answer a few questions and we'll compare your details against every scholarship and scheme in the
            platform using configured eligibility rules.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* Stepper */}
          <Card className="h-fit p-5 lg:sticky lg:top-24">
            <div className="mb-4 hidden lg:block">
              <p className="text-xs font-bold uppercase tracking-wider text-ink-400">Progress</p>
              <p className="mt-1 text-sm font-semibold text-ink-800">Step {step} of 4</p>
            </div>
            <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-brand-100 lg:mb-5">
              <div className="h-full rounded-full bg-brand-gradient transition-all duration-500" style={{ width: `${Math.max(8, progress)}%` }} />
            </div>
            <ol className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1.5">
              {STEPS.map((s) => {
                const state = s.id < step ? 'done' : s.id === step ? 'active' : 'todo';
                return (
                  <li key={s.id} className="flex-1 lg:flex-none">
                    <button
                      onClick={() => s.id < step && setStep(s.id)}
                      disabled={s.id > step}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
                        state === 'active' && 'bg-brand-50',
                        state === 'todo' && 'opacity-60'
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                          state === 'done' && 'bg-emerald-500 text-white',
                          state === 'active' && 'bg-brand-gradient text-white shadow-soft',
                          state === 'todo' && 'bg-brand-100 text-brand-500'
                        )}
                      >
                        {state === 'done' ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                      </span>
                      <span className="hidden min-w-0 lg:block">
                        <span className={cn('block text-sm font-bold', state === 'active' ? 'text-brand-700' : 'text-ink-800')}>
                          {s.title}
                        </span>
                        <span className="block truncate text-xs text-ink-400">{s.desc}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div className="mt-5 hidden rounded-xl border border-brand-100 bg-brand-50/50 p-3 lg:block">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-600">
                <Lock className="h-3.5 w-3.5 text-brand-500" /> Privacy note
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink-500">
                {user
                  ? 'Your profile is saved to your account and used only to compute matches.'
                  : 'Your details are used only for this check in the browser session.'}
              </p>
            </div>
          </Card>

          {/* Form */}
          <Card className="p-5 sm:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.22 }}
              >
                {step === 1 && (
                  <div>
                    <StepTitle icon={UserRound} title="Personal information" desc="Tell us a little about yourself." />
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <Input label="Full name" value={form.name} onChange={set('name')} error={errors.name} placeholder="Your full name" required />
                      <Input label="Age" type="number" min="1" max="110" value={form.age} onChange={set('age')} error={errors.age} placeholder="e.g. 20" required />
                      <Select label="Gender" value={form.gender} onChange={set('gender')} error={errors.gender} options={withBlank(GENDERS)} required />
                      <Select label="Category" value={form.category} onChange={set('category')} error={errors.category} options={withBlank(CATEGORIES)} required />
                      <Select label="State" value={form.state} onChange={set('state')} error={errors.state} options={withBlank(STATES)} required />
                      <Input label="District" value={form.district} onChange={set('district')} error={errors.district} placeholder="e.g. Bengaluru Urban" required />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <StepTitle icon={GraduationCap} title="Educational information" desc="Details about your current studies." />
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <Select label="Current education level" value={form.educationLevel} onChange={set('educationLevel')} error={errors.educationLevel} options={withBlank(EDUCATION_LEVELS)} required />
                      <Input label="Course name" value={form.courseName} onChange={set('courseName')} error={errors.courseName} placeholder="e.g. B.E. Computer Science" required />
                      <Input label="College / University" value={form.collegeName} onChange={set('collegeName')} error={errors.collegeName} placeholder="Institution name" required className="sm:col-span-2" />
                      <Input label="Current academic year" value={form.academicYear} onChange={set('academicYear')} error={errors.academicYear} placeholder="e.g. 2nd Year" required />
                      <Input label="Previous exam percentage" type="number" min="0" max="100" step="0.01" value={form.previousPercentage} onChange={set('previousPercentage')} error={errors.previousPercentage} placeholder="e.g. 82" required />
                      <Select label="Academic status" value={form.academicStatus} onChange={set('academicStatus')} error={errors.academicStatus} options={withBlank(ACADEMIC_STATUS)} required />
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div>
                    <StepTitle icon={Wallet} title="Financial information" desc="Used to match income-based schemes." />
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <Input
                        label="Annual family income (₹)"
                        type="number"
                        min="0"
                        step="1000"
                        value={form.annualIncome}
                        onChange={set('annualIncome')}
                        error={errors.annualIncome}
                        placeholder="e.g. 250000"
                        hint="Enter the total annual income of your household."
                        required
                      />
                      <Select label="Parent / guardian occupation" value={form.parentOccupation} onChange={set('parentOccupation')} error={errors.parentOccupation} options={withBlank(OCCUPATIONS)} required />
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
                        {errors.residence && <p className="mt-1 text-xs font-medium text-rose-600">{errors.residence}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div>
                    <StepTitle icon={ClipboardList} title="Additional information" desc="Optional details that unlock more schemes." />
                    <div className="mt-5 space-y-5">
                      <label className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
                        <input
                          type="checkbox"
                          checked={form.disability}
                          onChange={set('disability')}
                          className="mt-0.5 h-4 w-4 rounded border-brand-300 text-brand-600 focus:ring-brand-400"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-ink-800">I have a specified disability</span>
                          <span className="mt-0.5 block text-xs text-ink-500">
                            May unlock scholarships reserved for differently abled students.
                          </span>
                        </span>
                      </label>

                      <div>
                        <p className="label-base">Special eligibility categories (optional)</p>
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

                      <div className="rounded-2xl border border-brand-100 bg-white p-4">
                        <p className="text-xs font-bold uppercase tracking-wider text-ink-400">Review your details</p>
                        <div className="mt-3 grid gap-2 sm:grid-cols-2">
                          {reviewItems.map((item) => (
                            <div key={item.label} className="flex items-center justify-between gap-2 text-xs">
                              <span className="text-ink-500">{item.label}</span>
                              <span className="truncate font-semibold text-ink-800">{item.value || '—'}</span>
                            </div>
                          ))}
                        </div>
                        <button
                          onClick={() => setStep(1)}
                          className="mt-3 text-xs font-bold text-brand-700 hover:underline"
                        >
                          Edit details
                        </button>
                      </div>

                      <Alert variant="warning">
                        Results are a preliminary automated match, not an official eligibility decision. Always verify
                        documents and conditions on the official government portal.
                      </Alert>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-7 flex items-center justify-between gap-3 border-t border-brand-50 pt-5">
              <Button variant="secondary" onClick={goBack} disabled={step === 1}>
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
              {step < 4 ? (
                <Button onClick={goNext}>
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={submit} loading={submitting}>
                  <Sparkles className="h-4 w-4" /> Check my eligibility
                </Button>
              )}
            </div>

            {searchParams.get('ref') === 'home' && step === 1 && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-500">
                <Info className="h-3.5 w-3.5" /> Tip: signing in auto-fills your saved profile.
              </p>
            )}
          </Card>
        </div>
      </div>

      <AnimatePresence>
        {submitting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-ink-900/60 px-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-card"
            >
              <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-brand-200/60" />
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow">
                  <Sparkles className="h-7 w-7" />
                </span>
              </div>
              <p className="mt-5 font-display text-lg font-bold text-ink-900">Analyzing your profile…</p>
              <p className="mt-1 text-sm text-ink-500">
                Comparing your details against every scholarship and government scheme.
              </p>
              <div className="mt-5 flex justify-center">
                <Spinner className="h-5 w-5" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StepTitle({ icon: Icon, title, desc }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <h2 className="font-display text-lg font-bold text-ink-900">{title}</h2>
        <p className="text-sm text-ink-500">{desc}</p>
      </div>
    </div>
  );
}
