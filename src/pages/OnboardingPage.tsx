import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Loader2,
  Plus,
  Sparkles,
  Target,
  User,
  X,
} from 'lucide-react';
import { GoPrioLogo } from '../components/common/GoPrioLogo';
import { InfoBanner } from '../components/common/States';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { UserProfile } from '../types';

interface TagInputProps {
  label: string;
  placeholder: string;
  values: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
}

const TagInput: React.FC<TagInputProps> = ({ label, placeholder, values, onChange, suggestions }) => {
  const [draft, setDraft] = useState('');

  const addValue = (raw: string) => {
    const clean = raw.trim();
    if (!clean || values.some((v) => v.toLowerCase() === clean.toLowerCase())) return;
    onChange([...values, clean]);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-slate-300">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addValue(draft);
            }
          }}
          placeholder={placeholder}
          className="gp-input"
        />
        <button
          type="button"
          onClick={() => addValue(draft)}
          className="gp-btn-secondary shrink-0 px-3"
          aria-label={`Add to ${label}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-0.5">
          {values.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== item))}
                className="text-violet-300 hover:text-white"
                aria-label={`Remove ${item}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      {suggestions && suggestions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-slate-500">Examples:</span>
          {suggestions
            .filter((s) => !values.includes(s))
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addValue(s)}
                className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-400 transition-colors hover:border-blue-500/40 hover:text-blue-300"
              >
                + {s}
              </button>
            ))}
        </div>
      )}
    </div>
  );
};

const STEPS = [
  { id: 1, title: 'Personal Profile', icon: User },
  { id: 2, title: 'Career Direction', icon: Target },
  { id: 3, title: 'Goals & Opportunities', icon: Briefcase },
];

export const OnboardingPage: React.FC = () => {
  const { profile, saveProfile } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<UserProfile>({
    ...profile,
  });

  const progress = Math.round((step / STEPS.length) * 100);

  const handleFinish = async (skip = false) => {
    setSaving(true);
    const res = await saveProfile({
      ...form,
      onboardingCompleted: true,
    });
    setSaving(false);

    if (!res.ok) {
      addToast({
        title: 'Could not save profile',
        description: res.error ?? 'Please try again.',
        variant: 'error',
      });
      return;
    }

    if (res.warning) {
      addToast({
        title: 'Profile saved with notice',
        description: res.warning,
        variant: 'warning',
      });
    } else {
      addToast({
        title: skip ? 'Onboarding skipped' : 'Profile saved',
        description: 'Your GoPrio workspace is ready.',
        variant: 'success',
      });
    }

    navigate('/app', { replace: true });
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#050814] text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-subtle-grid opacity-30" />

      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between px-6 py-5">
        <GoPrioLogo showTagline />
        <button
          type="button"
          onClick={() => handleFinish(true)}
          className="text-xs font-medium text-slate-400 transition-colors hover:text-white"
        >
          Skip for now
        </button>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 pb-12 pt-4">
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-blue-400">
              <Sparkles className="h-3.5 w-3.5" />
              Step {step} of {STEPS.length}
            </span>
            <span className="text-slate-400">{progress}% complete</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {STEPS.map((s) => {
              const Icon = s.icon;
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'border-violet-500/50 bg-violet-500/15 text-white'
                      : done
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-white/[0.07] bg-white/[0.02] text-slate-500'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-5">
          <InfoBanner
            title="Backend Integration Note"
            description="Your profile is saved for your authenticated account. Connecting the n8n User Profile node to dynamically read user profiles from Supabase is a pending backend task."
          />
        </div>

        <div className="rounded-2xl border border-white/[0.09] bg-[#0B1120]/95 p-6 shadow-2xl sm:p-8">
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h1 className="text-xl font-bold text-white">Tell GoPrio about yourself</h1>
                <p className="mt-1 text-xs text-slate-400">
                  Personal context helps distinguish high-value messages from routine noise.
                </p>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Full name</label>
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Your full name"
                  className="gp-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Current role</label>
                <input
                  type="text"
                  value={form.currentRole}
                  onChange={(e) => setForm({ ...form, currentRole: e.target.value })}
                  placeholder="e.g., Computer Science Student, Software Engineer, Product Manager"
                  className="gp-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Educational or professional background
                </label>
                <textarea
                  rows={3}
                  value={form.background}
                  onChange={(e) => setForm({ ...form, background: e.target.value })}
                  placeholder="Briefly describe your degree, domain, or current work focus…"
                  className="gp-input resize-none"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h1 className="text-xl font-bold text-white">Define your career direction</h1>
                <p className="mt-1 text-xs text-slate-400">
                  GoPrio weights Goal Relevance at 40% and Interest Match at 10% in priority scoring.
                </p>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Career goal</label>
                <textarea
                  rows={3}
                  value={form.careerGoal}
                  onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
                  placeholder="e.g., Land an AI/ML engineering internship or build scalable web products."
                  className="gp-input resize-none"
                />
              </div>
              <TagInput
                label="Areas of interest"
                placeholder="Add an interest and press Enter"
                values={form.interests}
                onChange={(interests) => setForm({ ...form, interests })}
                suggestions={['Artificial Intelligence', 'Software Engineering', 'Startups', 'Product Design']}
              />
              <TagInput
                label="Skills currently being learned"
                placeholder="Add a skill and press Enter"
                values={form.skillsLearning}
                onChange={(skillsLearning) => setForm({ ...form, skillsLearning })}
                suggestions={['TypeScript', 'Python', 'Machine Learning', 'System Design']}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h1 className="text-xl font-bold text-white">Set objectives &amp; preferred opportunities</h1>
                <p className="mt-1 text-xs text-slate-400">
                  You can update all of these anytime from Profile &amp; Goals.
                </p>
              </div>
              <TagInput
                label="Current objectives"
                placeholder="Add an objective and press Enter"
                values={form.currentObjectives}
                onChange={(currentObjectives) => setForm({ ...form, currentObjectives })}
                suggestions={['Secure summer internship', 'Complete capstone project', 'Prepare for interviews']}
              />
              <TagInput
                label="Preferred opportunities"
                placeholder="Add an opportunity type and press Enter"
                values={form.preferredOpportunities}
                onChange={(preferredOpportunities) => setForm({ ...form, preferredOpportunities })}
                suggestions={['Internships', 'Hackathons', 'Research Fellowships', 'Mentorship']}
              />
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-white/[0.07] pt-5">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="gp-btn-secondary text-xs disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>

            {step < STEPS.length ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length, s + 1))}
                className="gp-btn-primary text-xs"
              >
                Continue
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleFinish(false)}
                className="gp-btn-primary text-xs"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    Complete Setup
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
