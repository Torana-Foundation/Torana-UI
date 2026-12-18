import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '@/src/components/auth/AuthLayout';
import { SocialLoginButtons } from '@/src/components/auth/SocialLoginButtons';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { useAuth } from '@/src/context/AuthContext';
import type { AuthProviderType } from '@/src/types/auth';

const DARK_INPUT_CLASS =
  'h-10 border-neutral-800 bg-black text-white placeholder:text-neutral-500 focus-visible:ring-blue-500 focus-visible:ring-offset-black';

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
      await loginWithProvider(provider);
      navigate(redirectTo, { replace: true });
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
          <Link to="/signup" className="font-medium text-white underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-rose-900/70 bg-rose-950/60 px-3 py-2.5 text-xs text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-medium text-neutral-300">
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
              className={DARK_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-password" className="block text-xs font-medium text-neutral-300">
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
                className={`${DARK_INPUT_CLASS} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-2.5 rounded p-0.5 text-neutral-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            className="h-10 w-full bg-[#0057FF] text-white hover:bg-[#0046D5] focus-visible:ring-blue-500 focus-visible:ring-offset-black"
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
          <div className="flex-grow border-t border-neutral-800" />
          <span className="mx-3 shrink-0 text-xs text-neutral-500">or</span>
          <div className="flex-grow border-t border-neutral-800" />
        </div>

        <SocialLoginButtons
          pendingProvider={pendingProvider}
          onSelectProvider={(provider) => void handleSocialLogin(provider)}
        />
      </div>
    </AuthLayout>
  );
}
