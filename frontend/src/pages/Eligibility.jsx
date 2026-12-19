import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, GraduationCap, Info, Landmark, ShieldCheck, Sparkles, UserRound, Wallet,
} from 'lucide-react';
import {
  Badge, Button, Card, Input, Select, Spinner, cn,
} from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { useI18n } from '../context/LanguageContext';
import {
  ACADEMIC_STATUS, CATEGORIES, EDUCATION_LEVELS, FARMER_STATUS, GENDERS,
  OCCUPATIONS, RESIDENCE_TYPES, SPECIAL_CATEGORIES, STATES, STUDENT_STATUS,
} from '../services/catalog';

const EMPTY = {
  fullName: '',
  age: '',
  gender: '',
  state: 'Karnataka',
  district: '',
  category: '',
  educationLevel: '',
  courseName: '',
  academicYear: '',
  previousPercentage: '',
  annualIncome: '',
  parentOccupation: '',
  occupation: '',
  studentStatus: '',
  farmerStatus: '',
  residence: '',
  disability: false,
  specialCategories: [],
};

function withBlank(options) {
  return [{ value: '', label: 'Select…' }, ...options.map((o) => ({ value: o, label: o }))];
}

export default function Eligibility() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const toast = useToast();
  const { user } = useAuth();
  const [form, setForm] = useState({ ...EMPTY });
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setLoadingProfile(true);
    api
      .get('/profile')
      .then(({ profile }) => {
        if (!active || !profile) return;
        setForm((f) => ({
          ...f,
          fullName: user.fullName || f.fullName,
          age: profile.age ?? f.age,
          gender: profile.gender || f.gender,
          state: profile.state || f.state,
          district: profile.district || f.district,
          category: profile.category || f.category,
          educationLevel: profile.educationLevel || f.educationLevel,
          courseName: profile.courseName || f.courseName,
          academicYear: profile.academicYear || f.academicYear,
          previousPercentage: profile.previousPercentage ?? f.previousPercentage,
          annualIncome: profile.annualIncome ?? f.annualIncome,
          parentOccupation: profile.parentOccupation || f.parentOccupation,
          occupation: profile.occupation || f.occupation,
          studentStatus: profile.studentStatus || f.studentStatus,
          farmerStatus: profile.farmerStatus || f.farmerStatus,
          residence: profile.residence || f.residence,
          disability: !!profile.disability,
          specialCategories: profile.specialCategories || [],
        }));
      })
      .catch(() => {})
      .finally(() => active && setLoadingProfile(false));
    return () => {
      active = false;
    };
  }, [user]);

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
    if (form.age && (Number(form.age) < 1 || Number(form.age) > 110)) {
      toast.error('Enter a valid age between 1 and 110.');
      return;
    }
    if (form.annualIncome && Number(form.annualIncome) < 0) {
      toast.error('Annual income cannot be negative.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.post('/eligibility/check', {
        ...form,
        age: form.age === '' ? null : Number(form.age),
        previousPercentage: form.previousPercentage === '' ? null : Number(form.previousPercentage),
        annualIncome: form.annualIncome === '' ? null : Number(form.annualIncome),
      });
      navigate('/results', { state: { result: data } });
    } catch (err) {
      toast.error(err.message || 'Could not check eligibility. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <Badge className="bg-brand-50 text-brand-700 border-brand-100">
            <Sparkles className="h-3.5 w-3.5" /> {t('nav.eligibility')}
          </Badge>
          <h1 className="mt-4 font-display text-3xl font-extrabold text-ink-900 sm:text-4xl">{t('eligibility.title')}</h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink-600 sm:text-base">{t('eligibility.subtitle')}</p>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50/50 px-4 py-3 text-xs leading-relaxed text-ink-600 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
            <span>{t('eligibility.guide')} {t('eligibility.fieldsNote')}</span>
          </p>
          {user && (
            <Button type="button" variant="secondary" size="sm" disabled={loadingProfile} onClick={() => toast.info('Your saved profile has been loaded.')}>
              {loadingProfile ? <Spinner className="h-4 w-4" /> : <UserRound className="h-4 w-4" />} Saved profile
            </Button>
          )}
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-5">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <Card className="p-5 sm:p-6">
              <FormSection icon={UserRound} title="Personal details" step="01" />
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Input label={t('form.fullName')} value={form.fullName} onChange={set('fullName')} placeholder="Your name" className="sm:col-span-2" />
                <Input label={`${t('form.age')} *`} type="number" min="1" max="110" value={form.age} onChange={set('age')} placeholder="e.g. 20" />
                <Select label={`${t('form.gender')} *`} value={form.gender} onChange={set('gender')} options={withBlank(GENDERS)} />
                <Select label={`${t('form.state')} *`} value={form.state} onChange={set('state')} options={withBlank(STATES)} />
                <Input label={t('form.district')} value={form.district} onChange={set('district')} placeholder="e.g. Bengaluru Urban" />
                <Select label={`${t('form.category')} *`} value={form.category} onChange={set('category')} options={withBlank(CATEGORIES)} />
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
            <Card className="p-5 sm:p-6">
              <FormSection icon={GraduationCap} title="Education" step="02" />
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Select label={`${t('form.education')} *`} value={form.educationLevel} onChange={set('educationLevel')} options={withBlank(EDUCATION_LEVELS)} />
                <Input label={t('form.course')} value={form.courseName} onChange={set('courseName')} placeholder="e.g. B.E. Computer Science" />
                <Input label="Academic year" value={form.academicYear} onChange={set('academicYear')} placeholder="e.g. 2nd Year" />
                <Input label="Previous percentage" type="number" min="0" max="100" step="0.01" value={form.previousPercentage} onChange={set('previousPercentage')} placeholder="e.g. 82" />
                <Select label="Academic status" value={form.academicStatus || ''} onChange={set('academicStatus')} options={withBlank(ACADEMIC_STATUS)} />
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
            <Card className="p-5 sm:p-6">
              <FormSection icon={Wallet} title="Income & occupation" step="03" />
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Input label={`${t('form.income')} *`} type="number" min="0" step="1000" value={form.annualIncome} onChange={set('annualIncome')} placeholder="e.g. 250000" />
                <Select label={t('form.parentOccupation')} value={form.parentOccupation} onChange={set('parentOccupation')} options={withBlank(OCCUPATIONS)} />
                <Select label={t('form.occupation')} value={form.occupation} onChange={set('occupation')} options={withBlank(OCCUPATIONS)} />
                <Select label={t('form.studentStatus')} value={form.studentStatus} onChange={set('studentStatus')} options={withBlank(STUDENT_STATUS)} />
                <Select label={t('form.farmerStatus')} value={form.farmerStatus} onChange={set('farmerStatus')} options={withBlank(FARMER_STATUS)} />
                <div>
                  <p className="label-base">{t('form.residence')}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {RESIDENCE_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, residence: type }))}
                        className={cn(
                          'rounded-2xl border px-3 py-2.5 text-sm font-semibold transition',
                          form.residence === type
                            ? 'border-brand-400 bg-brand-50 text-brand-700 ring-2 ring-brand-100'
                            : 'border-brand-100 bg-white text-ink-600 hover:border-brand-300'
                        )}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
            <Card className="p-5 sm:p-6">
              <FormSection icon={Landmark} title="Additional categories" step="04" />
              <div className="mt-5 space-y-4">
                <label className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/40 p-4">
                  <input
                    type="checkbox"
                    checked={form.disability}
                    onChange={set('disability')}
                    className="mt-0.5 h-4 w-4 rounded border-brand-300 text-brand-600 focus:ring-brand-400"
                  />
                  <span className="text-sm font-semibold text-ink-800">{t('form.disability')}</span>
                </label>
                <div>
                  <p className="label-base">{t('form.specialCategories')}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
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
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          <div className="flex flex-col items-center gap-3 pb-4">
            <Button type="submit" loading={loading} size="lg" className="w-full sm:w-auto">
              {t('form.checkEligibility')} <ArrowRight className="h-4 w-4" />
            </Button>
            <p className="flex items-center gap-1.5 text-center text-xs text-ink-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Final eligibility is decided by the concerned government department.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormSection({ icon: Icon, title, step }) {
  return (
    <div className="flex items-center gap-3 border-b border-brand-50 pb-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-soft">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-500">Step {step}</p>
        <h2 className="font-display text-base font-bold text-ink-900">{title}</h2>
      </div>
    </div>
  );
}
