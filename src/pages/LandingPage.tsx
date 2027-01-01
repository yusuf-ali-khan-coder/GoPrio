import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  CalendarClock,
  CheckCircle2,
  GitBranch,
  Layers,
  Menu,
  ShieldCheck,
  Sparkles,
  Target,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { GoPrioLogo } from '../components/common/GoPrioLogo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Brain,
    title: 'AI Email Analysis',
    description:
      'Gemini reads incoming messages to produce neutral summaries, categories, organizations, and general urgency signals.',
    accent: 'text-blue-700 bg-blue-500/10 ring-blue-600/25',
  },
  {
    icon: Zap,
    title: 'Intelligent Priority Scoring',
    description:
      'Transparent weighted scoring combines Goal Relevance (40%), Urgency (30%), Action Importance (20%), and Interest Match (10%).',
    accent: 'text-blue-700 bg-blue-500/10 ring-blue-600/25',
  },
  {
    icon: Target,
    title: 'Personalized Recommendations',
    description:
      'Matches incoming emails against your stated career goals, skills, and interests to highlight what actually moves you forward.',
    accent: 'text-blue-700 bg-blue-500/10 ring-blue-600/25',
  },
  {
    icon: CalendarClock,
    title: 'Deadline Detection',
    description:
      'Extracts explicit deadlines and important dates directly from email analysis so time-sensitive obligations surface early.',
    accent: 'text-blue-700 bg-blue-500/10 ring-blue-600/25',
  },
  {
    icon: GitBranch,
    title: 'Conversation Intelligence',
    description:
      'Separates confirmed Gmail thread relationships from possible related messages by sender and subject context.',
    accent: 'text-blue-700 bg-blue-500/10 ring-blue-600/25',
  },
  {
    icon: Layers,
    title: 'Smart Department Routing',
    description:
      'Recommends the most relevant department, routing confidence score, and suggested owner for structured triage.',
    accent: 'text-blue-700 bg-blue-500/10 ring-blue-600/25',
  },
  {
    icon: UserCheck,
    title: 'Human Review Recommendations',
    description:
      'Flags sensitive, ambiguous, or high-impact emails that deserve direct human judgment before taking action.',
    accent: 'text-blue-700 bg-blue-500/10 ring-blue-600/25',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Connect your email',
    description:
      'Incoming Gmail messages enter the automated n8n processing pipeline (multi-user Gmail connection is planned for backend rollout).',
  },
  {
    step: '02',
    title: 'Let AI understand your inbox',
    description:
      'Google Gemini analyzes full email content alongside previous conversation context from Supabase to extract structured intelligence.',
  },
  {
    step: '03',
    title: 'Discover what deserves attention',
    description:
      'Every message receives a transparent 0–100 priority score classified into Critical, High, Medium, or Low bands.',
  },
  {
    step: '04',
    title: 'Take informed action',
    description:
      'Review deadlines, extracted entities, recommended next steps, and human-review flags inside one calm workspace.',
  },
];

const BENEFITS = [
  'Eliminate inbox guesswork with deterministic 40/30/20/10 priority weighting.',
  'Stop missing buried deadlines with structured date and context extraction.',
  'See why every message matters with explainable personalization summaries.',
  'Keep confirmed threads clearly separated from possible related matches.',
  'Protect privacy with Supabase Auth and Row Level Security scoping.',
  'Honest status reporting with zero fabricated metrics or fake activity.',
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F3F0E5] text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-900/10 bg-[#F3F0E5]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/" className="shrink-0">
            <GoPrioLogo showTagline={false} />
          </Link>

          <nav className="hidden items-center gap-7 md:flex">
            <a href="#features" className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950">
              How it works
            </a>
            <a href="#benefits" className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950">
              Benefits
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {user ? (
              <Link to="/app" className="gp-btn-primary text-xs sm:text-sm">
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:text-slate-950"
                >
                  Sign in
                </Link>
                <Link to="/signup" className="gp-btn-primary py-2 text-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-900/5 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-900/10 bg-[#E9E5D8] px-5 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-slate-700"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-slate-700"
              >
                How it works
              </a>
              <a
                href="#benefits"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-slate-700"
              >
                Benefits
              </a>
              <div className="mt-2 flex gap-2 border-t border-slate-900/10 pt-3">
                <Link to="/login" className="gp-btn-secondary flex-1 py-2 text-xs">
                  Sign in
                </Link>
                <Link to="/signup" className="gp-btn-primary flex-1 py-2 text-xs">
                  Get Started
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-16 sm:px-8 sm:pt-20 lg:pb-28">
          <div className="animate-hero-enter inline-flex items-center gap-2 rounded-full border border-[#34432F]/15 bg-[#FAF8F1] px-3.5 py-1 text-xs font-medium text-slate-700">
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Email Prioritization &amp; Intelligence
          </div>

          <h1 className="animate-hero-enter animate-hero-enter-1 mt-6 max-w-4xl text-5xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-6xl sm:leading-[1.02] lg:text-[76px]">
            Your Inbox Deserves{' '}
            <span className="text-blue-400">
              Intelligence.
            </span>
          </h1>

          <p className="animate-hero-enter animate-hero-enter-2 mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            GoPrio uses AI to understand your emails, identify what matters, and prioritize your
            next move.
          </p>

          <div className="animate-hero-enter animate-hero-enter-3 mt-8 flex flex-col items-start gap-3 sm:flex-row">
            <Link to={user ? '/app' : '/signup'} className="gp-btn-primary w-full px-6 py-3 text-sm sm:w-auto">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#features" className="gp-btn-secondary w-full px-6 py-3 text-sm sm:w-auto">
              Explore Features
            </a>
          </div>

          {/* Product Preview Mockup (explicitly labeled as UI preview) */}
          <div className="animate-hero-enter animate-hero-enter-4 mt-16 max-w-6xl">
            <div className="overflow-hidden rounded-xl border border-[#34432F]/15 bg-[#FAF8F1] shadow-xl shadow-[#24351F]/10">
              <div className="flex items-center justify-between border-b border-[#34432F]/10 bg-[#E9E5D8] px-4 py-3">
                <span className="text-[11px] font-medium text-slate-600">
                  GoPrio Workspace — Illustrative Interface Preview
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 p-5 text-left lg:grid-cols-12 sm:p-6">
                {/* Left mockup sidebar summary */}
                <div className="space-y-2.5 lg:col-span-3">
                  <div className="rounded-lg border border-blue-700/20 bg-blue-700/[0.06] p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-800">
                      Priority Formula
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      Goal <strong className="text-slate-950">40%</strong> · Urgency{' '}
                      <strong className="text-slate-950">30%</strong> · Action{' '}
                      <strong className="text-slate-950">20%</strong> · Interest{' '}
                      <strong className="text-slate-950">10%</strong>
                    </p>
                  </div>
                  <div className="space-y-1.5 rounded-xl border border-[#34432F]/10 bg-[#F3F0E5] p-3">
                    {[
                      { label: 'Critical', range: '80–100', color: 'bg-red-500' },
                      { label: 'High', range: '60–79', color: 'bg-orange-500' },
                      { label: 'Medium', range: '40–59', color: 'bg-yellow-500' },
                      { label: 'Low', range: '0–39', color: 'bg-green-500' },
                    ].map((band) => (
                      <div key={band.label} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 text-slate-700">
                          <span className={`h-2 w-2 rounded-full ${band.color}`} />
                          {band.label}
                        </span>
                        <span className="font-mono text-[11px] text-slate-600">{band.range}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right mockup triage rows */}
                <div className="space-y-3 lg:col-span-9">
                  {[
                    {
                      badge: 'Critical',
                      score: '91',
                      badgeCls: 'bg-red-500/10 text-red-800 border-red-500/25',
                      title: 'Sample layout: Time-sensitive opportunity matching career goals',
                      meta: 'Goal Relevance · Urgency · Action Required · Deadline Extracted',
                    },
                    {
                      badge: 'High',
                      score: '72',
                      badgeCls: 'bg-orange-500/10 text-orange-800 border-orange-500/25',
                      title: 'Sample layout: Project follow-up within confirmed Gmail thread',
                      meta: 'Conversation Context · Suggested Owner · Department Routing',
                    },
                    {
                      badge: 'Medium',
                      score: '50',
                      badgeCls: 'bg-yellow-500/10 text-yellow-900 border-yellow-500/25',
                      title: 'Sample layout: Informational digest with matched interest tags',
                      meta: 'AI Summary · Entities · No Urgent Action Required',
                    },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-[#34432F]/10 bg-[#F3F0E5] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-slate-950">{item.title}</p>
                        <p className="text-xs text-slate-400">{item.meta}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${item.badgeCls}`}
                        >
                          {item.badge}
                        </span>
                        <span className="rounded-lg border border-[#34432F]/10 bg-[#E9E5D8] px-2 py-0.5 font-mono text-xs font-semibold text-slate-900">
                          {item.score}/100
                        </span>
                      </div>
                    </div>
                  ))}
                  <p className="pt-1 text-right text-[11px] text-slate-600">
                    Illustrative layout preview only. Your real dashboard populates exclusively from
                    authenticated Supabase records.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
            Capabilities
          </p>
          <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Structured intelligence for every email
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Built directly around the existing Gmail → n8n → Gemini → Supabase analysis pipeline.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="gp-card-interactive group p-6">
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-inset transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_0_24px_rgba(54,90,49,0.22)] group-hover:ring-blue-400/60 ${feat.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-950">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-900/10 bg-[#E9E5D8] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
              How It Works
            </p>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              From raw inbox to clear next steps
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => (
              <div key={item.step} className="group relative rounded-xl border border-[#34432F]/12 bg-[#FAF8F1] p-6 transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40 hover:shadow-card">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-700/20 bg-blue-700/10 font-mono text-xs font-semibold text-blue-800 ring-1 ring-inset ring-blue-700/10 transition-all duration-200 group-hover:-translate-y-1 group-hover:border-blue-600/50 group-hover:shadow-[0_0_24px_rgba(54,90,49,0.22)]">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              Why GoPrio
            </p>
            <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Calm focus in a noisy inbox
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Instead of guessing which message deserves attention, GoPrio explains every score,
              highlights deadlines, and flags items that warrant human review.
            </p>
            <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-[#34432F]/10 bg-[#FAF8F1] p-3.5 text-xs text-slate-700">
              <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-emerald-700" />
              <span>
                Gmail connection is handled securely via backend integration — GoPrio never claims a
                mailbox is connected until verified.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:col-span-7">
            {BENEFITS.map((benefit) => (
              <div
                key={benefit}
                className="group flex items-start gap-3 rounded-xl border border-[#34432F]/12 bg-[#FAF8F1] p-4 transition-all duration-200 hover:-translate-y-1 hover:border-blue-600/40 hover:shadow-card"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue-700/20 bg-blue-700/10 ring-1 ring-inset ring-blue-700/10 transition-all duration-200 group-hover:-translate-y-1 group-hover:border-blue-600/50 group-hover:shadow-[0_0_24px_rgba(54,90,49,0.22)]">
                  <CheckCircle2 className="h-4 w-4 text-blue-400" />
                </span>
                <p className="text-sm leading-relaxed text-slate-700">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-5xl px-5 pb-20 sm:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-[#34432F]/12 bg-[#E9E5D8] px-6 py-14 text-center sm:px-12">
          <h2 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Ready to prioritize what actually matters?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-700">
            Create your GoPrio profile, define your goals, and explore your prioritized Supabase
            email intelligence workspace.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to={user ? '/app' : '/signup'} className="gp-btn-primary px-6 py-3 text-sm">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/login" className="gp-btn-secondary px-6 py-3 text-sm">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900/10 bg-[#E9E5D8] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 sm:flex-row sm:px-8">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <GoPrioLogo size="sm" />
            <p className="text-xs text-slate-600">
              GoPrio — Your Inbox, Intelligently Prioritized.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600">
            <a href="#features" className="hover:text-slate-950">Features</a>
            <a href="#how-it-works" className="hover:text-slate-950">How it works</a>
            <a href="#benefits" className="hover:text-slate-950">Benefits</a>
            <Link to="/login" className="hover:text-slate-950">Sign in</Link>
            <Link to="/signup" className="hover:text-slate-950">Get Started</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
