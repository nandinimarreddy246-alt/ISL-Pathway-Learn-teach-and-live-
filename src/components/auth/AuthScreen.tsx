import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  isValidEmailFormat,
  validateLoginForm,
  validateRegistrationForm,
} from '../../utils/authErrors';

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthScreen() {
  const { login, register, resetPassword } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMessage(null);
    setSuccessMessage(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (mode === 'login') {
      const validationError = validateLoginForm(email, password);
      if (validationError) {
        setErrorMessage(validationError);
        return;
      }
      setSubmitting(true);
      try {
        await login(email, password);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to sign in.',
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'register') {
      const validationError = validateRegistrationForm({
        fullName,
        email,
        password,
        confirmPassword,
      });
      if (validationError) {
        setErrorMessage(validationError);
        return;
      }
      setSubmitting(true);
      try {
        await register(fullName, email, password);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to create student account.',
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!isValidEmailFormat(email)) {
      setErrorMessage('Please enter a valid student email address to reset your password.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email);
      setSuccessMessage(
        `Password reset instructions have been sent to ${email.trim()}. Check your inbox and spam folder.`,
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to send password reset email.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9FC] flex flex-col lg:flex-row">
      {/* Compact Mobile Header */}
      <div className="lg:hidden bg-[#2E1065] text-white px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-violet-100" aria-hidden="true" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white block leading-none">
              ISL Pathway
            </span>
            <span className="text-xs text-violet-200 mt-1 block">
              Indian Sign Language Learning Platform
            </span>
          </div>
        </div>
      </div>

      {/* Desktop Brand & Editorial Showcase Panel */}
      <aside className="hidden lg:flex lg:w-[46%] lg:h-screen lg:sticky lg:top-0 bg-[#2E1065] text-white p-12 xl:p-14 flex-col justify-between overflow-hidden">
        <div>
          <div className="flex items-center gap-3 mb-9">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-violet-100" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              ISL Pathway
            </span>
          </div>

          <h1 className="text-3xl xl:text-4xl font-semibold leading-tight tracking-tight text-white max-w-md mb-4 [text-wrap:balance]">
            Structured Indian Sign Language learning, built for every student.
          </h1>
          <p className="text-violet-100/90 text-base leading-relaxed max-w-md">
            Track your daily study streak, explore foundational ISL course categories, organize classes and assignments, and manage your own private learning profile.
          </p>
        </div>

        <div className="my-6 rounded-2xl overflow-hidden border border-white/15 bg-[#3B177C] shadow-lg">
          {!imageFailed ? (
            <img
              src="/src/assets/images/auth_pathway_art_1797550661523.jpg"
              alt="Stepped lavender and deep violet geometric pathways illustrating structured learning progression"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-56 xl:h-64 object-cover"
            />
          ) : (
            <div className="w-full h-56 xl:h-64 bg-gradient-to-br from-[#4C1D95] to-[#2E1065] flex flex-col items-center justify-center p-6 text-center">
              <GraduationCap className="w-10 h-10 text-violet-200 mb-3" aria-hidden="true" />
              <p className="text-sm font-medium text-violet-100">
                ISL Pathway Student Workspace
              </p>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-violet-200">
          <span>Independent student accounts</span>
          <span>Private Firestore progress storage</span>
          <span>Guided ISL pathways</span>
        </div>
      </aside>

      {/* Right Authentication Form Panel */}
      <main className="flex-1 flex items-center justify-center p-5 sm:p-10 lg:p-16">
        <div className="w-full max-w-md bg-white border border-[#EAE6F3] rounded-2xl p-6 sm:p-8 shadow-sm">
          {mode !== 'forgot' ? (
            <div
              role="tablist"
              aria-label="Account authentication mode"
              className="grid grid-cols-2 gap-1 p-1 bg-[#F4F1FA] rounded-xl mb-7"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`py-2.5 px-4 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                  mode === 'login'
                    ? 'bg-white text-[#1E1B2E] shadow-sm'
                    : 'text-[#5B5470] hover:text-[#1E1B2E]'
                }`}
              >
                Student Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`py-2.5 px-4 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                  mode === 'register'
                    ? 'bg-white text-[#1E1B2E] shadow-sm'
                    : 'text-[#5B5470] hover:text-[#1E1B2E]'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#6D28D9] hover:text-[#5B21B6] mb-6 min-h-[40px] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to Sign In
            </button>
          )}

          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-[#1E1B2E] tracking-tight">
              {mode === 'login' && 'Welcome back'}
              {mode === 'register' && 'Create your student account'}
              {mode === 'forgot' && 'Reset your password'}
            </h2>
            <p className="text-sm text-[#5B5470] mt-1.5 leading-relaxed">
              {mode === 'login' &&
                'Sign in with your personal email and password to open your ISL Pathway dashboard.'}
              {mode === 'register' &&
                'Register with any email address to create your private ISL learning profile.'}
              {mode === 'forgot' &&
                'Enter the email address linked to your student account to receive a reset link.'}
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
                >
                  Full name
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-[#7C7494] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-fullname"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-[#1E1B2E] text-sm placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#7C7494] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-[#1E1B2E] text-sm placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-sm font-medium text-[#1E1B2E]"
                  >
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-medium text-[#6D28D9] hover:text-[#5B21B6] whitespace-nowrap shrink-0"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#7C7494] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={
                      mode === 'login' ? 'current-password' : 'new-password'
                    }
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === 'register' ? 'At least 8 characters' : 'Enter your password'
                    }
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-[#1E1B2E] text-sm placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#7C7494] hover:text-[#1E1B2E] rounded-lg"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-sm font-medium text-[#1E1B2E] mb-1.5"
                >
                  Confirm password
                </label>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#7C7494] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DDD6EB] bg-white text-[#1E1B2E] text-sm placeholder:text-[#968EAE] focus:border-[#6D28D9] focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-2.5 px-5 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 min-h-[44px] whitespace-nowrap shrink-0"
            >
              {submitting && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              {mode === 'login' && (submitting ? 'Signing in...' : 'Sign In')}
              {mode === 'register' &&
                (submitting ? 'Creating account...' : 'Create Student Account')}
              {mode === 'forgot' &&
                (submitting ? 'Sending link...' : 'Send Reset Link')}
            </button>
          </form>

          <p className="mt-6 pt-5 border-t border-[#EAE6F3] text-xs text-[#5B5470] text-center leading-relaxed">
            Every student account is private and stores its own profile and progress in Cloud Firestore.
          </p>
        </div>
      </main>
    </div>
  );
}
