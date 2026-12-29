import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '@/src/auth/components/AuthLayout';
import { SocialLoginButtons } from '@/src/auth/components/SocialLoginButtons';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { useAuth } from '@/src/auth/context/AuthContext';
import type { AuthProviderType } from '@/src/auth/types/auth';

const AUTH_INPUT_CLASS =
  'h-10 border-[#C9D5E8] bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-[#0057FF] focus-visible:ring-[#0057FF]/15 focus-visible:ring-offset-0 dark:border-[#30303B] dark:bg-[#111115] dark:text-white dark:placeholder:text-zinc-500 dark:focus-visible:border-zinc-400 dark:focus-visible:ring-zinc-400/20 dark:focus-visible:ring-offset-[#17171C]';

export function LoginPage() {
  const { operator, isLoading, loginWithEmail, loginWithProvider } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pendingProvider, setPendingProvider] = useState<AuthProviderType | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isLoading && operator) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleEmailSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMessage('Enter a valid work email address.');
      return;
    }
    if (!password) {
      setErrorMessage('Enter your password.');
      return;
    }

    setPendingProvider('credentials');
    try {
      await loginWithEmail({ email: trimmedEmail, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setPendingProvider(null);
    }
  };

  const handleSocialLogin = async (provider: 'torana' | 'google' | 'github') => {
    setErrorMessage(null);
    setPendingProvider(provider);
    try {
      const signedIn = await loginWithProvider(provider);
      if (signedIn) {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'OAuth sign-in failed. Please try again.');
    } finally {
      setPendingProvider(null);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Access your organization directory and IAM controls."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-medium text-[#0057FF] underline-offset-4 hover:underline dark:text-white">
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
              Work email
            </label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={pendingProvider !== null}
              className={AUTH_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
              Password
            </label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={pendingProvider !== null}
                className={`${AUTH_INPUT_CLASS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-2.5 rounded p-0.5 text-slate-400 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-zinc-400 dark:hover:text-white dark:focus-visible:ring-zinc-400"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="h-10 w-full"
            disabled={pendingProvider !== null}
          >
            {pendingProvider === 'credentials' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign in</span>
            )}
          </Button>
        </form>

        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-[#DCE5F2] dark:border-[#272730]" />
          <span className="mx-3 shrink-0 text-xs text-slate-400 dark:text-zinc-500">or</span>
          <div className="flex-grow border-t border-[#DCE5F2] dark:border-[#272730]" />
        </div>

        <SocialLoginButtons
          pendingProvider={pendingProvider}
          onSelectProvider={(provider) => void handleSocialLogin(provider)}
        />
      </div>
    </AuthLayout>
  );
}
