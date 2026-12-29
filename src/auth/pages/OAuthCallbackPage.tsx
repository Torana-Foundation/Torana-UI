import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { AuthLayout } from '@/src/auth/components/AuthLayout';
import { useAuth } from '@/src/auth/context/AuthContext';

export function OAuthCallbackPage() {
  const { completeOAuthCallback } = useAuth();
  const navigate = useNavigate();
  const startedRef = useRef(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const search = window.location.search;
    if (search) {
      window.history.replaceState(null, '', window.location.pathname);
    }

    completeOAuthCallback(search)
      .then(() => {
        navigate('/', { replace: true });
      })
      .catch((err) => {
        setErrorMessage(
          err instanceof Error ? err.message : 'Unable to complete GitHub sign-in. Please try again.'
        );
      });
  }, [completeOAuthCallback, navigate]);

  return (
    <AuthLayout
      title={errorMessage ? 'Sign-in failed' : 'Completing sign-in'}
      subtitle={
        errorMessage
          ? 'We could not verify your GitHub session.'
          : 'Verifying your GitHub authentication with Torana...'
      }
      footer={
        <Link to="/login" className="font-medium text-[#0057FF] underline-offset-4 hover:underline dark:text-white">
          Back to sign in
        </Link>
      }
    >
      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-600 dark:text-zinc-300">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Establishing session...</span>
        </div>
      )}
    </AuthLayout>
  );
}
