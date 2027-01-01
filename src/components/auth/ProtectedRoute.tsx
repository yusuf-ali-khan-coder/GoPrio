import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { GoPrioLogo } from '../common/GoPrioLogo';
import { Link } from 'react-router-dom';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { configured, loading, user } = useAuth();
  const location = useLocation();

  if (!configured) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-surface-canvas px-6 text-center text-slate-900">
        <GoPrioLogo size="lg" showTagline />
        <div className="mt-8 max-w-md rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
          <ShieldAlert className="mx-auto h-8 w-8 text-amber-400" />
          <h1 className="mt-3 text-lg font-semibold text-slate-950">Supabase Configuration Required</h1>
          <p className="mt-2 text-xs leading-relaxed text-amber-900/80">
            Protected routes require real Supabase authentication. Add{' '}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px]">VITE_SUPABASE_URL</code>{' '}
            and{' '}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px]">
              VITE_SUPABASE_ANON_KEY
            </code>{' '}
            to <code className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px]">.env.local</code> and
            restart the dev server.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/" className="gp-btn-secondary text-xs">
              Back to Landing Page
            </Link>
            <Link to="/login" className="gp-btn-primary text-xs">
              Go to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-canvas text-slate-700">
        <GoPrioLogo size="md" />
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
          Verifying your session…
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
};
