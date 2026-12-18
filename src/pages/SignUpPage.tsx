import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLayout } from '@/src/components/auth/AuthLayout';
import { SocialLoginButtons } from '@/src/components/auth/SocialLoginButtons';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { useAuth } from '@/src/context/AuthContext';
import type { AuthProviderType } from '@/src/types/auth';

const DARK_INPUT_CLASS =
  'h-10 border-neutral-800 bg-black text-white placeholder:text-neutral-500 focus-visible:ring-blue-500 focus-visible:ring-offset-black';

export function SignUpPage() {
  const { operator, isLoading, signUpWithEmail, loginWithProvider } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pendingProvider, setPendingProvider] = useState<AuthProviderType | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isLoading && operator) {
    return <Navigate to="/" replace />;
  }

  const handleSignUpSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage('Enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Enter a valid work email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setPendingProvider('credentials');
    try {
      await signUpWithEmail({
        name: name.trim(),
        email: email.trim(),
        organization: organization.trim() || 'Torana Platform',
        password,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setPendingProvider(null);
    }
  };

  const handleSocialSignUp = async (provider: 'torana' | 'google' | 'github') => {
    setErrorMessage(null);
    setPendingProvider(provider);
    try {
      await loginWithProvider(provider);
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'OAuth sign-up failed. Please try again.');
    } finally {
      setPendingProvider(null);
    }
  };

  return (
    <AuthLayout
      title="Create account"
      subtitle="Provision operator access for Torana."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-white underline-offset-4 hover:underline">
            Sign in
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

        <form onSubmit={(e) => void handleSignUpSubmit(e)} className="space-y-3.5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="signup-name" className="block text-xs font-medium text-neutral-300">
              Full name
            </label>
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Aarav Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={pendingProvider !== null}
              className={DARK_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-email" className="block text-xs font-medium text-neutral-300">
              Work email
            </label>
            <Input
              id="signup-email"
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
            <label htmlFor="signup-org" className="block text-xs font-medium text-neutral-300">
              Organization <span className="font-normal text-neutral-500">(optional)</span>
            </label>
            <Input
              id="signup-org"
              type="text"
              autoComplete="organization"
              placeholder="Acme Financial Corp"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              disabled={pendingProvider !== null}
              className={DARK_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="block text-xs font-medium text-neutral-300">
              Password
            </label>
            <div className="relative">
              <Input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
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

          <div className="space-y-1.5">
            <label htmlFor="signup-confirm" className="block text-xs font-medium text-neutral-300">
              Confirm password
            </label>
            <Input
              id="signup-confirm"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={pendingProvider !== null}
              className={DARK_INPUT_CLASS}
            />
          </div>

          <Button
            type="submit"
            className="mt-1 h-10 w-full bg-[#0057FF] text-white hover:bg-[#0046D5] focus-visible:ring-blue-500 focus-visible:ring-offset-black"
            disabled={pendingProvider !== null}
          >
            {pendingProvider === 'credentials' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Creating account...</span>
              </>
            ) : (
              <span>Create account</span>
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
          onSelectProvider={(provider) => void handleSocialSignUp(provider)}
        />
      </div>
    </AuthLayout>
  );
}
