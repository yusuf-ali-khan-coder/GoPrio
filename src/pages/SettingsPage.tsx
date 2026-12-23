import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Database,
  LogOut,
  MailWarning,
  Moon,
  Shield,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { ANALYSIS_TABLE, EMAILS_TABLE, isSupabaseConfigured } from '../services/supabase';
import type { NotificationPreferences } from '../types';

const NOTIF_KEY = 'goprio_notification_prefs';

const DEFAULT_PREFS: NotificationPreferences = {
  criticalAlerts: true,
  highPriorityAlerts: true,
  deadlineReminders: true,
  humanReviewAlerts: true,
  weeklyDigest: false,
};

export const SettingsPage: React.FC = () => {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [prefs, setPrefs] = useState<NotificationPreferences>(() => {
    try {
      const saved = localStorage.getItem(NOTIF_KEY);
      if (saved) return { ...DEFAULT_PREFS, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return DEFAULT_PREFS;
  });

  const supabaseReady = isSupabaseConfigured();

  const togglePref = (key: keyof NotificationPreferences) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(NOTIF_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    addToast({
      title: 'Preference saved locally',
      description: 'Server-side notification delivery requires backend integration.',
      variant: 'info',
    });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account, appearance, integration status, and privacy information.
        </p>
      </div>

      {/* Account & Profile */}
      <section className="gp-card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <UserCircle2 className="mt-0.5 h-5 w-5 text-blue-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Account</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Signed in as <strong className="text-slate-800 dark:text-slate-200">{user?.email}</strong>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/app/profile" className="gp-btn-secondary text-xs">
              Edit Profile &amp; Goals
            </Link>
            <button type="button" onClick={handleSignOut} className="gp-btn-secondary text-xs text-red-500 hover:bg-red-500/10 dark:text-red-400">
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </section>

      {/* Integration Status (100% honest) */}
      <section className="gp-card space-y-4 p-6">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Integration Status
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-4.5 w-4.5 text-emerald-400" />
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">Supabase</p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Tables: <code className="font-mono">{EMAILS_TABLE}</code>,{' '}
                  <code className="font-mono">{ANALYSIS_TABLE}</code>
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                supabaseReady
                  ? 'bg-emerald-500/15 text-emerald-500 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-500 dark:text-amber-300'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              {supabaseReady ? 'Configured' : 'Not configured'}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
            <div className="flex items-start gap-3">
              <MailWarning className="mt-0.5 h-4.5 w-4.5 text-amber-400" />
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Gmail Account Connection
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Multi-user OAuth connection is not yet implemented in the backend.
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-500 dark:text-amber-300">
              Pending backend
            </span>
          </div>
        </div>
      </section>

      {/* Theme */}
      <section className="gp-card space-y-4 p-6">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Appearance</h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Choose your preferred GoPrio interface theme.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors ${
              theme === 'dark'
                ? 'border-violet-500/50 bg-violet-500/15 text-violet-300'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-400'
            }`}
          >
            <Moon className="h-4 w-4" />
            Dark Navy (Default)
          </button>
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors ${
              theme === 'light'
                ? 'border-blue-500/50 bg-blue-500/15 text-blue-600'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/[0.08] dark:text-slate-400'
            }`}
          >
            <Sun className="h-4 w-4" />
            Light
          </button>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="gp-card space-y-4 p-6">
        <div className="flex items-start gap-3">
          <Bell className="mt-0.5 h-5 w-5 text-violet-400" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Notification Preferences
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Stored locally in your browser until backend notification delivery is connected.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
          {(
            [
              ['criticalAlerts', 'Critical priority alerts (80–100)'],
              ['highPriorityAlerts', 'High priority alerts (60–79)'],
              ['deadlineReminders', 'Upcoming deadline alerts'],
              ['humanReviewAlerts', 'Human review recommendations'],
              ['weeklyDigest', 'Weekly email intelligence digest'],
            ] as Array<[keyof NotificationPreferences, string]>
          ).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center justify-between py-3 text-xs">
              <span className="text-slate-700 dark:text-slate-200">{label}</span>
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={() => togglePref(key)}
                className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Privacy */}
      <section className="gp-card p-6">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 text-blue-400" />
          <div className="space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Privacy &amp; Security
            </h2>
            <p>
              GoPrio frontend queries only use the public Supabase anonymous key with authenticated
              Row Level Security scoping. Service-role keys, n8n credentials, and Gemini API keys are
              never exposed in browser code.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
