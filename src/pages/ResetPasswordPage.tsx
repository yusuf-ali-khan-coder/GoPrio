import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, Lock } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const ResetPasswordPage: React.FC = () => {
  const { updatePassword } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const res = await updatePassword(password);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    setDone(true);
    addToast({ title: 'Password updated', variant: 'success' });
    window.setTimeout(() => navigate('/app', { replace: true }), 1400);
  };

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password to finish recovering your GoPrio account."
      footer={
        <p className="text-center text-xs text-neutral-400">
          <Link to="/login" className="font-semibold text-[#E5E5E5] hover:text-[#E5E5E5]">
            Return to sign in
          </Link>
        </p>
      }
    >
      {done ? (
        <div className="space-y-3 rounded-xl border border-[#333333] bg-[#242424] p-5 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-[#E5E5E5]" />
          <p className="text-sm font-semibold text-white">Password updated</p>
          <p className="text-xs text-[#E5E5E5]">Redirecting you to your workspace…</p>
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
            <label htmlFor="new-password" className="mb-1.5 block text-xs font-medium text-neutral-300">
              New password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 characters"
                className="gp-input pl-9"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="confirm-new-password" className="mb-1.5 block text-xs font-medium text-neutral-300">
              Confirm new password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
              <input
                id="confirm-new-password"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat new password"
                className="gp-input pl-9"
                required
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="gp-btn-primary w-full py-2.5">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating password…
              </>
            ) : (
              'Update password'
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};
