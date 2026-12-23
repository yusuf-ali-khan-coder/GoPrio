import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, ArrowLeft } from 'lucide-react';
import { GoPrioLogo } from '../common/GoPrioLogo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ title, subtitle, children, footer }) => {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#050814] text-slate-100">
      {/* Subtle background glow & grid */}
      <div className="pointer-events-none fixed inset-0 bg-subtle-grid opacity-40" />
      <div className="pointer-events-none fixed -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600/20 via-violet-600/20 to-cyan-500/10 blur-3xl" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link to="/" className="transition-opacity hover:opacity-90">
          <GoPrioLogo showTagline />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 py-8">
        <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left editorial panel */}
          <div className="hidden space-y-6 lg:col-span-5 lg:block">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              Supabase Authenticated Access
            </div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
              Your inbox, intelligibly prioritized.
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              GoPrio turns incoming emails into structured priority scores, deadline intelligence,
              conversation context, and recommended next actions powered by Google Gemini and
              Supabase.
            </p>
            <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <p className="text-xs leading-relaxed text-slate-300">
                  All user data is scoped to your authenticated Supabase session and protected by
                  Row Level Security policies.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-400">
                <div className="rounded-lg bg-white/[0.03] px-2.5 py-2">
                  <span className="font-semibold text-white">40%</span> Goal Relevance
                </div>
                <div className="rounded-lg bg-white/[0.03] px-2.5 py-2">
                  <span className="font-semibold text-white">30%</span> Urgency
                </div>
                <div className="rounded-lg bg-white/[0.03] px-2.5 py-2">
                  <span className="font-semibold text-white">20%</span> Action Importance
                </div>
                <div className="rounded-lg bg-white/[0.03] px-2.5 py-2">
                  <span className="font-semibold text-white">10%</span> Interest Match
                </div>
              </div>
            </div>
          </div>

          {/* Right auth card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/[0.09] bg-[#0B1120]/90 p-7 shadow-2xl backdrop-blur-xl sm:p-8">
              <div className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
                <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
              </div>
              {children}
              {footer && <div className="mt-6 border-t border-white/[0.07] pt-5">{footer}</div>}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
