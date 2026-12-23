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
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-[#B3B3B3]">
          Manage your account, appearance, integration status, and privacy information.
        </p>
      </div>

      {/* Account & Profile */}
      <section className="gp-card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <UserCircle2 className="mt-0.5 h-5 w-5 text-blue-400" />
            <div>
              <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">Account</h2>
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-[#B3B3B3]">
                Signed in as <strong className="text-neutral-800 dark:text-[#E5E5E5]">{user?.email}</strong>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/app/profile" className="gp-btn-secondary text-xs">
              Edit Profile &amp; Goals
            </Link>
            <button type="button" onClick={handleSignOut} className="gp-btn-secondary text-xs text-[#FFFFFF] hover:bg-[#242424] dark:text-[#E5E5E5]">
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </section>

      {/* Integration Status (100% honest) */}
      <section className="gp-card space-y-4 p-6">
        <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
          Integration Status
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-neutral-200 p-4 dark:border-[#333333] dark:bg-[#1A1A1A]">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-4.5 w-4.5 text-emerald-400" />
              <div>
                <p className="text-xs font-semibold text-neutral-900 dark:text-white">Supabase</p>
                <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-[#B3B3B3]">
                  Tables: <code className="font-mono">{EMAILS_TABLE}</code>,{' '}
                  <code className="font-mono">{ANALYSIS_TABLE}</code>
                </p>
              </div>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                supabaseReady
                  ? 'bg-[#242424] text-[#FFFFFF] dark:text-[#E5E5E5]'
                  : 'bg-[#242424] text-[#FFFFFF] dark:text-[#E5E5E5]'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              {supabaseReady ? 'Configured' : 'Not configured'}
            </span>
          </div>

          <div className="flex items-start justify-between gap-3 rounded-xl border border-[#333333] bg-[#242424] p-4">
            <div className="flex items-start gap-3">
              <MailWarning className="mt-0.5 h-4.5 w-4.5 text-amber-400" />
              <div>
                <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Gmail Account Connection
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-[#B3B3B3]">
                  Multi-user OAuth connection is not yet implemented in the backend.
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-[#242424] px-2.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF] dark:text-[#E5E5E5]">
              Pending backend
            </span>
          </div>
        </div>
      </section>

      {/* Theme */}
      <section className="gp-card space-y-4 p-6">
        <div>
          <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">Appearance</h2>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-[#B3B3B3]">
            Choose your preferred GoPrio interface theme.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors ${
              theme === 'dark'
                ? 'border-[#333333] bg-[#242424] text-[#E5E5E5]'
                : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-[#333333] dark:text-[#B3B3B3]'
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
                ? 'border-[#333333] bg-[#242424] text-[#FFFFFF]'
                : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50 dark:border-[#333333] dark:text-[#B3B3B3]'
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
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Notification Preferences
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-[#B3B3B3]">
              Stored locally in your browser until backend notification delivery is connected.
            </p>
          </div>
        </div>

        <div className="divide-y divide-neutral-100 dark:divide-[#262626]">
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
              <span className="text-neutral-700 dark:text-[#E5E5E5]">{label}</span>
              <input
                type="checkbox"
                checked={prefs[key]}
                onChange={() => togglePref(key)}
                className="h-4 w-4 rounded border-neutral-300 text-[#FFFFFF] focus:ring-[#333333]"
              />
            </label>
          ))}
        </div>
      </section>

      {/* Privacy */}
      <section className="gp-card p-6">
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 text-blue-400" />
          <div className="space-y-1.5 text-xs leading-relaxed text-neutral-600 dark:text-[#B3B3B3]">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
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
