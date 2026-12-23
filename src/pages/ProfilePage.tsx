import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { InfoBanner } from '../components/common/States';
import { ProfileAvatar } from '../components/common/ProfileAvatar';
import type { UserProfile } from '../types';

interface ListEditorProps {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}

const ListEditor: React.FC<ListEditorProps> = ({ label, values, onChange, placeholder }) => {
  const [draft, setDraft] = useState('');

  const add = () => {
    const clean = draft.trim();
    if (!clean || values.some((v) => v.toLowerCase() === clean.toLowerCase())) return;
    onChange([...values, clean]);
    setDraft('');
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-neutral-700 dark:text-[#D4D4D4]">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          placeholder={placeholder}
          className="gp-input"
        />
        <button type="button" onClick={add} className="gp-btn-secondary shrink-0 px-3">
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#333333] bg-[#242424] px-2.5 py-1 text-xs font-medium text-[#FFFFFF] dark:text-[#E5E5E5]"
            >
              {item}
              <button
                type="button"
                onClick={() => onChange(values.filter((v) => v !== item))}
                className="opacity-75 hover:opacity-100"
                aria-label={`Remove ${item}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProfilePage: React.FC = () => {
  const { user, profile, profileSource, profileWarning, saveProfile } = useAuth();
  const { addToast } = useToast();

  const [form, setForm] = useState<UserProfile>(profile);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await saveProfile({ ...form, onboardingCompleted: true });
    setSaving(false);

    if (!res.ok) {
      addToast({ title: 'Save failed', description: res.error ?? 'Unable to update profile.', variant: 'error' });
      return;
    }

    if (res.warning) {
      addToast({ title: 'Saved to account metadata', description: res.warning, variant: 'warning' });
    } else {
      addToast({ title: 'Profile updated', description: 'Your goals and preferences were saved.', variant: 'success' });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Profile &amp; Goals
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-[#B3B3B3]">
            Manage the personal context GoPrio uses to evaluate goal relevance and interest match.
          </p>
        </div>
        <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-[11px] font-medium text-neutral-500 dark:border-[#333333] dark:bg-[#1A1A1A] dark:text-[#B3B3B3]">
          Storage: {profileSource === 'profiles_table' ? 'Supabase profiles table' : 'Supabase Auth metadata'}
        </span>
      </div>

      <InfoBanner
        title="Dynamic n8n Profile Sync Pending"
        description="The existing n8n workflow currently uses a hardcoded demonstration User Profile node. Updating your profile here saves it to your authenticated Supabase account and prepares it for future dynamic workflow lookup."
      />

      {profileWarning && (
        <InfoBanner title="Profile Table Notice" description={profileWarning} />
      )}

      <form onSubmit={handleSave} className="gp-card space-y-6 p-6">
        <div className="flex items-center gap-4 border-b border-neutral-200 pb-5 dark:border-[#333333]">
          <ProfileAvatar name={form.fullName} email={user?.email} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-neutral-900 dark:text-white">
              {form.fullName || 'Your Name'}
            </p>
            <p className="truncate text-xs text-neutral-500 dark:text-[#B3B3B3]">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700 dark:text-[#D4D4D4]">
              Full name
            </label>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Your name"
              className="gp-input"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-neutral-700 dark:text-[#D4D4D4]">
              Current role
            </label>
            <input
              type="text"
              value={form.currentRole}
              onChange={(e) => setForm({ ...form, currentRole: e.target.value })}
              placeholder="e.g., CS Student, Software Engineer"
              className="gp-input"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700 dark:text-[#D4D4D4]">
            Educational or professional background
          </label>
          <textarea
            rows={2}
            value={form.background}
            onChange={(e) => setForm({ ...form, background: e.target.value })}
            placeholder="Describe your background…"
            className="gp-input resize-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-neutral-700 dark:text-[#D4D4D4]">
            Career goal
          </label>
          <textarea
            rows={3}
            value={form.careerGoal}
            onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
            placeholder="What are you working toward?"
            className="gp-input resize-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <ListEditor
            label="Areas of interest"
            values={form.interests}
            onChange={(interests) => setForm({ ...form, interests })}
            placeholder="Add interest and press Enter"
          />
          <ListEditor
            label="Skills currently being learned"
            values={form.skillsLearning}
            onChange={(skillsLearning) => setForm({ ...form, skillsLearning })}
            placeholder="Add skill and press Enter"
          />
          <ListEditor
            label="Current objectives"
            values={form.currentObjectives}
            onChange={(currentObjectives) => setForm({ ...form, currentObjectives })}
            placeholder="Add objective and press Enter"
          />
          <ListEditor
            label="Preferred opportunities"
            values={form.preferredOpportunities}
            onChange={(preferredOpportunities) => setForm({ ...form, preferredOpportunities })}
            placeholder="Add opportunity type and press Enter"
          />
        </div>

        <div className="flex justify-end border-t border-neutral-200 pt-5 dark:border-[#333333]">
          <button type="submit" disabled={saving} className="gp-btn-primary text-xs sm:text-sm">
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Profile &amp; Goals
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
