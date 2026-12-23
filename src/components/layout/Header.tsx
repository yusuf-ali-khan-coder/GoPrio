import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Search,
  Settings,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useEmails } from '../../context/EmailsContext';
import { useTheme } from '../../context/ThemeContext';
import { ProfileAvatar } from '../common/ProfileAvatar';
import { formatRelativeTime } from '../../utils/priority';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { user, profile, signOut } = useAuth();
  const { emails, loading, refreshEmails, globalSearch, setGlobalSearch } = useEmails();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = profile.fullName || user?.email?.split('@')[0] || 'User';
  const todayLabel = new Date().toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const alerts = useMemo(() => {
    return emails
      .filter((e) => e.analysis?.priorityLabel === 'Critical' || e.analysis?.requiresHumanReview || Boolean(e.analysis?.deadline))
      .slice(0, 6);
  }, [emails]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/app/priority-inbox');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-neutral-200 bg-white/85 px-4 backdrop-blur-xl sm:px-6 dark:border-[#333333] dark:bg-[#0A0A0A]/80">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-xl p-2 text-neutral-500 hover:bg-neutral-100 lg:hidden dark:text-[#D4D4D4] dark:hover:bg-[#2A2A2A]"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden min-w-0 sm:block">
          <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
            Welcome, {displayName}
          </p>
          <p className="text-[11px] text-neutral-500 dark:text-[#B3B3B3]">{todayLabel}</p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative ml-auto hidden w-full max-w-xs md:block lg:ml-6 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search emails…"
            className="gp-input py-1.5 pl-9 pr-3 text-xs"
          />
        </form>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={refreshEmails}
          disabled={loading}
          className="rounded-xl p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-50 dark:text-[#B3B3B3] dark:hover:bg-[#2A2A2A] dark:hover:text-white"
          title="Refresh data from Supabase"
          aria-label="Refresh emails"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#B3B3B3] dark:hover:bg-[#2A2A2A] dark:hover:text-white"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Notifications Panel */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            className="relative rounded-xl p-2 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#B3B3B3] dark:hover:bg-[#2A2A2A] dark:hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {alerts.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#FFFFFF] ring-2 ring-white dark:ring-[#0A0A0A]" />
            )}
          </button>

          {notifOpen && (
            <div className="animate-fade-in absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-[#333333] dark:bg-[#1A1A1A]">
              <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3 dark:border-[#333333]">
                <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Intelligence Alerts
                </p>
                <span className="text-[11px] text-neutral-500 dark:text-[#B3B3B3]">
                  {alerts.length} active
                </span>
              </div>
              <div className="max-h-80 divide-y divide-neutral-100 overflow-y-auto dark:divide-[#262626]">
                {alerts.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-neutral-500 dark:text-[#B3B3B3]">
                    No critical, deadline, or review alerts found in your stored emails.
                  </p>
                ) : (
                  alerts.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate(`/app/emails/${item.id}`);
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-neutral-50 dark:hover:bg-[#2A2A2A]"
                    >
                      {item.analysis?.deadline ? (
                        <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#E5E5E5]" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5E5E5]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-neutral-900 dark:text-[#FFFFFF]">
                          {item.subject}
                        </p>
                        <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-[#B3B3B3]">
                          {item.analysis?.priorityLabel ?? 'Pending'} ·{' '}
                          {item.analysis?.requiresHumanReview
                            ? 'Human review flagged'
                            : item.analysis?.deadline || formatRelativeTime(item.receivedAt)}
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-full p-0.5 transition-opacity hover:opacity-90"
            aria-label="Open profile menu"
          >
            <ProfileAvatar name={profile.fullName} email={user?.email} size="sm" />
          </button>

          {profileOpen && (
            <div className="animate-fade-in absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl dark:border-[#333333] dark:bg-[#1A1A1A]">
              <div className="border-b border-neutral-200 px-4 py-3 dark:border-[#333333]">
                <p className="truncate text-xs font-semibold text-neutral-900 dark:text-white">
                  {displayName}
                </p>
                <p className="truncate text-[11px] text-neutral-500 dark:text-[#B3B3B3]">
                  {user?.email}
                </p>
              </div>
              <div className="p-1.5">
                <Link
                  to="/app/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:text-[#D4D4D4] dark:hover:bg-[#2A2A2A]"
                >
                  <UserCircle2 className="h-4 w-4" />
                  Profile &amp; Goals
                </Link>
                <Link
                  to="/app/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 dark:text-[#D4D4D4] dark:hover:bg-[#2A2A2A]"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    await signOut();
                    navigate('/login', { replace: true });
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#FFFFFF] hover:bg-[#242424] dark:text-[#E5E5E5]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
