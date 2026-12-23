import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2, Lock, Mail } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage: React.FC = () => {
  const { signIn, configured } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/app';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    addToast({ title: 'Welcome back to GoPrio', variant: 'success' });
    navigate(from, { replace: true });
  };

  return (
    <AuthLayout
      title="Sign in to GoPrio"
      subtitle="Access your prioritized inbox, deadlines, and AI email intelligence."
      footer={
        <p className="text-center text-xs text-neutral-400">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-[#E5E5E5] hover:text-[#E5E5E5]">
            Create an account
          </Link>
        </p>
      }
    >
      {!configured && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#333333] bg-[#242424] p-3 text-xs text-[#E5E5E5]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5E5E5]" />
          <span>
            Supabase is not configured yet. Add <code className="font-mono">VITE_SUPABASE_URL</code>{' '}
            and <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> to{' '}
            <code className="font-mono">.env.local</code> to enable real sign-in.
          </span>
        </div>
      )}

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#333333] bg-[#242424] p-3 text-xs text-[#E5E5E5]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5E5E5]" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-neutral-300">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="gp-input pl-9"
              required
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-medium text-neutral-300">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[#E5E5E5] hover:text-[#E5E5E5]"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="gp-input pl-9"
              required
            />
          </div>
        </div>

        <button type="submit" disabled={submitting} className="gp-btn-primary mt-2 w-full py-2.5">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};
