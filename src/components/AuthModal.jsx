import React, { useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';

export default function AuthModal({
  isOpen,
  onClose,
  onSignIn,
  onSignUp,
  onToast,
}) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const resetForm = () => {
    setErrorMessage('');
    setPassword('');
  };

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        await onSignIn({ email, password });
        onToast({
          type: 'success',
          title: 'Signed in successfully',
          message: `Welcome back to ClassHub.`,
        });
        resetForm();
        onClose();
      } else {
        if (!fullName.trim()) {
          throw new Error('Please enter your full name.');
        }
        const res = await onSignUp({ fullName, email, password });
        if (res?.session) {
          onToast({
            type: 'success',
            title: 'Account created',
            message: `Signed in as ${fullName.trim()}.`,
          });
          resetForm();
          onClose();
        } else {
          onToast({
            type: 'success',
            title: 'Verification required',
            message:
              'Check your email inbox to confirm your account before signing in.',
          });
          setMode('signin');
          resetForm();
        }
      }
    } catch (err) {
      setErrorMessage(
        err?.message || 'Authentication failed. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="glass-card relative w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/25 to-cyan-500/25 text-cyan-300 ring-1 ring-indigo-500/40">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 id="auth-modal-title" className="text-lg font-bold text-white">
              {mode === 'signin' ? 'Sign In to ClassHub' : 'Create Student Account'}
            </h2>
            <p className="text-xs text-slate-400">
              UVCE Batch 2030 · Email &amp; Password Access
            </p>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-[#090D16]/70 p-1">
          <button
            type="button"
            onClick={() => handleModeSwitch('signin')}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              mode === 'signin'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('signup')}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              mode === 'signup'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-fullname"
                className="mb-1.5 block text-xs font-semibold text-slate-300"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Aarav Mehta"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#090D16] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090D16] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-semibold text-slate-300"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-white/[0.1] bg-[#090D16] py-2.5 pl-9 pr-3.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {mode === 'signin'
                ? submitting
                  ? 'Signing in...'
                  : 'Sign In'
                : submitting
                  ? 'Creating account...'
                  : 'Create Account & Sign In'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
