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
  const [mode, setMode] = useState('signin');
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
          message: 'Welcome back to ClassHub.',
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#131313]/35 p-4 backdrop-blur-[2px] dark:bg-black/65"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bento-card relative w-full max-w-md rounded-2xl p-6 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication modal"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-[#737373] transition-colors hover:bg-[#F6F6F3] hover:text-[#131313] dark:text-[#A19E95] dark:hover:bg-[#25231F] dark:hover:text-[#F5F4F0]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFCD71] to-[#F5A623] text-[#734A00]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="auth-modal-title"
              className="text-lg font-bold text-[#131313] dark:text-[#F5F4F0]"
            >
              {mode === 'signin' ? 'Sign In to ClassHub' : 'Create Student Account'}
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A19E95]">
              UVCE Batch 2030 · Email &amp; Password Access
            </p>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#EFECE6] bg-[#F6F6F3] p-1 dark:border-[#2C2A24] dark:bg-[#161512]">
          <button
            type="button"
            onClick={() => handleModeSwitch('signin')}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              mode === 'signin'
                ? 'bg-white text-[#131313] shadow-xs dark:bg-[#2B2316] dark:text-[#FFCD71]'
                : 'text-[#737373] hover:text-[#131313] dark:text-[#A19E95] dark:hover:text-[#F5F4F0]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('signup')}
            className={`rounded-lg py-2 text-xs font-semibold transition-all ${
              mode === 'signup'
                ? 'bg-white text-[#131313] shadow-xs dark:bg-[#2B2316] dark:text-[#FFCD71]'
                : 'text-[#737373] hover:text-[#131313] dark:text-[#A19E95] dark:hover:text-[#F5F4F0]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-[#B01212] dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="auth-fullname"
                className="mb-1.5 block text-xs font-semibold text-[#131313] dark:text-[#F5F4F0]"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373] dark:text-[#8A877F]" />
                <input
                  id="auth-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Aarav Mehta"
                  className="w-full rounded-xl border border-[#E8E5DF] bg-[#FBFBF9] py-2.5 pl-9 pr-3.5 text-sm text-[#131313] placeholder-[#737373] focus:border-[#F5A623] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFF7E8] dark:border-[#322F28] dark:bg-[#161512] dark:text-[#F5F4F0] dark:placeholder-[#8A877F] dark:focus:bg-[#161512] dark:focus:ring-[#2B2316]"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-semibold text-[#131313] dark:text-[#F5F4F0]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373] dark:text-[#8A877F]" />
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FBFBF9] py-2.5 pl-9 pr-3.5 text-sm text-[#131313] placeholder-[#737373] focus:border-[#F5A623] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFF7E8] dark:border-[#322F28] dark:bg-[#161512] dark:text-[#F5F4F0] dark:placeholder-[#8A877F] dark:focus:bg-[#161512] dark:focus:ring-[#2B2316]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-semibold text-[#131313] dark:text-[#F5F4F0]"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373] dark:text-[#8A877F]" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#FBFBF9] py-2.5 pl-9 pr-3.5 text-sm text-[#131313] placeholder-[#737373] focus:border-[#F5A623] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FFF7E8] dark:border-[#322F28] dark:bg-[#161512] dark:text-[#F5F4F0] dark:placeholder-[#8A877F] dark:focus:bg-[#161512] dark:focus:ring-[#2B2316]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#131313] py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#2A2A2A] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#FFCD71] dark:text-[#131313] dark:hover:bg-[#F5A623]"
          >
            {submitting && (
              <Loader2 className="h-4 w-4 animate-spin text-[#FFCD71] dark:text-[#131313]" />
            )}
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
