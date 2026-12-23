import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home, SearchX } from 'lucide-react';
import { GoPrioLogo } from '../components/common/GoPrioLogo';
import { useAuth } from '../context/AuthContext';

export const NotFoundPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-12 text-center">
      <GoPrioLogo size="md" showTagline />
      <div className="gp-card mt-8 max-w-md p-7">
        <SearchX className="mx-auto h-9 w-9 text-slate-400" />
        <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
          404
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Page not found
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          The page you requested does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={user ? '/app' : '/'} className="gp-btn-primary text-xs">
            <Home className="h-3.5 w-3.5" />
            {user ? 'Back to Dashboard' : 'Back to Home'}
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="gp-btn-secondary text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
};
