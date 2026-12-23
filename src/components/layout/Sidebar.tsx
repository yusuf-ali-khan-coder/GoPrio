import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  CalendarClock,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings,
  UserCircle2,
  X,
} from 'lucide-react';
import { GoPrioLogo } from '../common/GoPrioLogo';
import { useAuth } from '../../context/AuthContext';
import { useEmails } from '../../context/EmailsContext';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { signOut } = useAuth();
  const { metrics } = useEmails();
  const navigate = useNavigate();

  const navItems = [
    { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
    {
      to: '/app/priority-inbox',
      label: 'Priority Inbox',
      icon: Inbox,
      badge: metrics.criticalCount > 0 ? metrics.criticalCount : undefined,
      badgeColor: 'bg-red-500/20 text-red-400',
    },
    { to: '/app/all-emails', label: 'All Emails', icon: Mail },
    { to: '/app/deadlines', label: 'Important Deadlines', icon: CalendarClock },
    {
      to: '/app/action-required',
      label: 'Action Required',
      icon: CheckSquare,
      badge: metrics.actionRequiredCount > 0 ? metrics.actionRequiredCount : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-400',
    },
    { to: '/app/conversations', label: 'Conversations', icon: GitBranch },
    { to: '/app/insights', label: 'Insights & Analytics', icon: BarChart3 },
  ];

  const accountItems = [
    { to: '/app/profile', label: 'Profile & Goals', icon: UserCircle2 },
    { to: '/app/settings', label: 'Settings', icon: Settings },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  const renderNavLink = (item: (typeof navItems)[number]) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={onCloseMobile}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-150 ${
            isActive
              ? 'bg-gradient-to-r from-blue-600/20 to-violet-600/15 text-blue-600 ring-1 ring-inset ring-blue-500/25 dark:text-white dark:ring-violet-500/30'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
          } ${collapsed ? 'justify-center px-2' : ''}`
        }
      >
        <Icon className="h-[18px] w-[18px] shrink-0" />
        {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
        {!collapsed && item.badge !== undefined && (
          <span
            className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums ${
              item.badgeColor ?? 'bg-blue-500/20 text-blue-400'
            }`}
          >
            {item.badge}
          </span>
        )}
      </NavLink>
    );
  };

  const content = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white dark:border-white/[0.1] dark:bg-surface-sidebar">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4 dark:border-white/[0.06]">
        <NavLink to="/app" onClick={onCloseMobile} className="min-w-0">
          <GoPrioLogo collapsed={collapsed} showTagline={!collapsed} />
        </NavLink>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-white/[0.06]"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Workspace
            </p>
          )}
          {navItems.map(renderNavLink)}
        </div>

        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Account
            </p>
          )}
          {accountItems.map((item) => renderNavLink({ ...item, end: false }))}
        </div>
      </nav>

      {/* Footer actions */}
      <div className="shrink-0 space-y-1 border-t border-slate-200 p-3 dark:border-white/[0.06]">
        <button
          type="button"
          onClick={handleSignOut}
          title={collapsed ? 'Sign out' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400 ${
            collapsed ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          className={`hidden w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 lg:flex dark:hover:bg-white/[0.05] dark:hover:text-slate-200 ${
            collapsed ? 'justify-center px-2' : ''
          }`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden shrink-0 transition-[width] duration-200 lg:block ${
          collapsed ? 'w-[72px]' : 'w-[252px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{content}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[264px] max-w-[85vw]">{content}</aside>
        </div>
      )}
    </>
  );
};
