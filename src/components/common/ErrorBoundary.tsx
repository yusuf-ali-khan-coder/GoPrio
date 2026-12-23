import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { GoPrioLogo } from './GoPrioLogo';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred while rendering this page.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface-canvas px-6 text-center text-slate-900 dark:text-slate-100">
          <GoPrioLogo size="lg" showTagline />
          <div className="gp-card mt-8 max-w-md p-6">
            <AlertTriangle className="mx-auto h-8 w-8 text-amber-400" />
            <h1 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
              Something went wrong
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {this.state.message}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="gp-btn-primary text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reload Page
              </button>
              <a href="/" className="gp-btn-secondary text-xs">
                <Home className="h-3.5 w-3.5" />
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
