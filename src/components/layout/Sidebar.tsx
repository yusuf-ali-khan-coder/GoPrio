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
      badgeColor: 'bg-[#242424] text-[#E5E5E5]',
    },
    { to: '/app/all-emails', label: 'All Emails', icon: Mail },
    { to: '/app/deadlines', label: 'Important Deadlines', icon: CalendarClock },
    {
      to: '/app/action-required',
      label: 'Action Required',
      icon: CheckSquare,
      badge: metrics.actionRequiredCount > 0 ? metrics.actionRequiredCount : undefined,
      badgeColor: 'bg-[#242424] text-[#E5E5E5]',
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
              ? 'bg-gradient-to-r from-white/10 to-white/10 text-[#FFFFFF] ring-1 ring-inset ring-[#333333] dark:text-white dark:ring-[#333333]'
              : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-[#B3B3B3] dark:hover:bg-[#2A2A2A] dark:hover:text-neutral-100'
          } ${collapsed ? 'justify-center px-2' : ''}`
        }
      >
        <Icon className="h-[18px] w-[18px] shrink-0" />
        {!collapsed && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
        {!collapsed && item.badge !== undefined && (
          <span
            className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums ${
              item.badgeColor ?? 'bg-[#242424] text-[#E5E5E5]'
            }`}
          >
            {item.badge}
          </span>
        )}
      </NavLink>
    );
  };

  const content = (
    <div className="flex h-full flex-col border-r border-neutral-200 bg-white dark:border-[#333333] dark:bg-[#000000]">
      {/* Brand */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-neutral-200 px-4 dark:border-[#333333]">
        <NavLink to="/app" onClick={onCloseMobile} className="min-w-0">
          <GoPrioLogo collapsed={collapsed} showTagline={!collapsed} />
        </NavLink>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 lg:hidden dark:hover:bg-[#2A2A2A]"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
              Workspace
            </p>
          )}
          {navItems.map(renderNavLink)}
        </div>

        <div className="space-y-1">
          {!collapsed && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
              Account
            </p>
          )}
          {accountItems.map((item) => renderNavLink({ ...item, end: false }))}
        </div>
      </nav>

      {/* Footer actions */}
      <div className="shrink-0 space-y-1 border-t border-neutral-200 p-3 dark:border-[#333333]">
        <button
          type="button"
          onClick={handleSignOut}
          title={collapsed ? 'Sign out' : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-neutral-500 transition-colors hover:bg-[#242424] hover:text-[#FFFFFF] dark:text-[#B3B3B3] dark:hover:text-[#E5E5E5] ${
            collapsed ? 'justify-center px-2' : ''
          }`}
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          className={`hidden w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 lg:flex dark:hover:bg-[#2A2A2A] dark:hover:text-neutral-200 ${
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
