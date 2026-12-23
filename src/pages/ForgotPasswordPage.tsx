import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { useAuth } from '../context/AuthContext';

export const ForgotPasswordPage: React.FC = () => {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your account email address.');
      return;
    }

    setSubmitting(true);
    const res = await sendPasswordReset(email);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    setSent(true);
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address and we will send a Supabase password recovery link."
      footer={
        <p className="text-center text-xs text-neutral-400">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-[#E5E5E5] hover:text-[#E5E5E5]">
            Back to sign in
          </Link>
        </p>
      }
    >
      {sent ? (
        <div className="space-y-3 rounded-xl border border-[#333333] bg-[#242424] p-5 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#E5E5E5]" />
          <h2 className="text-sm font-semibold text-white">Recovery email sent</h2>
          <p className="text-xs leading-relaxed text-[#E5E5E5]">
            If an account exists for <span className="font-semibold text-white">{email}</span>, you
            will receive a link to set a new password shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#333333] bg-[#242424] p-3 text-xs text-[#E5E5E5]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E5E5E5]" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="reset-email" className="mb-1.5 block text-xs font-medium text-neutral-300">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                id="reset-email"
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

          <button type="submit" disabled={submitting} className="gp-btn-primary w-full py-2.5">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending link…
              </>
            ) : (
              'Send recovery link'
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};
