import React, { useState } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Eye, EyeOff, Lock, Mail, ArrowLeft, ArrowRight, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

interface AdminLoginProps {
  onSuccess: () => void;
  onNavigateHome: () => void;
}

export default function AdminLogin({ onSuccess, onNavigateHome }: AdminLoginProps) {
  const { signIn, resetPassword, authError, clearError } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetFeedback, setResetFeedback] = useState<{ message: string; success: boolean } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = localError || authError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    clearError();

    if (!email.trim() || !password) {
      setLocalError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signIn(email.trim(), password);
      if (result.success) {
        onSuccess();
      } else {
        setLocalError(result.error || 'Authentication failed. Please check your credentials.');
      }
    } catch (err: unknown) {
      console.error('[AdminLogin] Unexpected error during sign-in:', err);
      const msg = (err as { message?: string })?.message || 'Unexpected error during sign-in. Please try again.';
      setLocalError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;

    setSubmitting(true);
    try {
      const res = await resetPassword(resetEmail.trim());
      setResetFeedback(res);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4EE] flex flex-col justify-center items-center p-4 sm:p-6 selection:bg-[#C8F542] selection:text-black [background-image:radial-gradient(#d1d1c7_1px,transparent_1px)] [background-size:20px_20px]">
      {/* Top action row */}
      <div className="w-full max-w-[420px] mb-5 flex justify-between items-center">
        <button
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Live Portfolio</span>
        </button>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black text-[#C8F542] text-xs font-bold shadow-xs">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Admin Portal</span>
        </span>
      </div>

      {/* Main Login Card matching public site Contact card */}
      <div className="w-full max-w-[420px] bg-white rounded-3xl p-7 sm:p-10 border border-slate-200 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative radial accent like in Contact.tsx */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#C8F542]/20 rounded-full blur-3xl pointer-events-none" />

        {/* Monogram and Heading */}
        <div className="text-center mb-8 relative z-10">
          <div className="w-14 h-14 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-black text-lg border-2 border-slate-200 shadow-xs mx-auto mb-3">
            MR
          </div>
          <h1 className="text-3xl font-black text-slate-950 tracking-tight">
            {resetMode ? (
              <>Reset <span className="font-italic-serif font-normal text-black text-3xl">Password</span></>
            ) : (
              <>Admin <span className="font-italic-serif font-normal text-black text-3xl">Login</span></>
            )}
          </h1>
          <p className="text-sm text-slate-600 mt-2 font-medium">
            {resetMode
              ? 'Enter your admin email to receive reset instructions'
              : 'Sign in to access portfolio management'}
          </p>
        </div>

        {/* Global Error Banner */}
        {displayError && !resetMode && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800 text-sm animate-fade-in relative z-10"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600" />
            <div className="flex-1">
              <p className="font-bold text-xs uppercase tracking-wide text-red-900">Authentication Error</p>
              <p className="mt-0.5 text-xs font-medium text-red-700 leading-relaxed">{displayError}</p>
            </div>
            <button
              onClick={() => {
                setLocalError(null);
                clearError();
              }}
              type="button"
              className="text-red-400 hover:text-red-800 text-base font-bold min-h-[44px] min-w-[32px] flex items-center justify-center"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* Feedback message for password reset */}
        {resetFeedback && (
          <div
            className={`mb-6 p-4 rounded-2xl border flex items-start gap-3 text-sm animate-fade-in relative z-10 ${
              resetFeedback.success
                ? 'bg-[#C8F542]/20 border-[#C8F542] text-black font-semibold'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {resetFeedback.success ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-black mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600 mt-0.5" />
            )}
            <p className="text-xs sm:text-sm font-medium leading-relaxed">{resetFeedback.message}</p>
          </div>
        )}

        {!resetMode ? (
          /* Sign In Form */
          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Email Address *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all text-sm font-medium min-h-[44px]"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setResetEmail(email);
                    setResetFeedback(null);
                  }}
                  className="text-xs text-slate-500 hover:text-black font-semibold transition-colors min-h-[44px] flex items-center"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-12 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all text-sm font-medium min-h-[44px]"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center justify-center text-slate-400 hover:text-black focus:outline-none min-h-[44px] min-w-[44px]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Signature Portfolio Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-black hover:bg-slate-900 text-white font-bold text-base transition-all shadow-xl flex items-center justify-center gap-3 min-h-[48px] disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                <span className="flex items-center gap-2">
                  <span>Sign In to Dashboard</span>
                  <div className="w-6 h-6 rounded-full bg-[#C8F542] text-black flex items-center justify-center shrink-0">
                    <ArrowRight className="w-3.5 h-3.5 font-bold stroke-[2.5]" />
                  </div>
                </span>
              )}
            </button>
          </form>
        ) : (
          /* Forgot Password Form */
          <form onSubmit={handleResetPassword} className="space-y-5 relative z-10">
            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Admin Email Address *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all text-sm font-medium min-h-[44px]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-black hover:bg-slate-900 text-white font-bold text-base transition-all shadow-xl flex items-center justify-center gap-3 min-h-[48px] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
            >
              {submitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Sending reset link...</span>
                </div>
              ) : (
                <span className="flex items-center gap-2">
                  <span>Send Reset Link</span>
                  <div className="w-6 h-6 rounded-full bg-[#C8F542] text-black flex items-center justify-center shrink-0">
                    <ArrowRight className="w-3.5 h-3.5 font-bold stroke-[2.5]" />
                  </div>
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setResetMode(false);
                setResetFeedback(null);
              }}
              className="w-full text-center text-xs font-bold text-slate-600 hover:text-black transition-colors py-2.5 min-h-[44px] flex items-center justify-center"
            >
              ← Back to Sign in
            </button>
          </form>
        )}

        <div className="mt-8 pt-5 border-t border-slate-200 text-center relative z-10">
          <p className="text-xs text-slate-400 font-medium">
            Authorized admin access only &bull; Firebase Live Auth
          </p>
        </div>
      </div>
    </div>
  );
}
