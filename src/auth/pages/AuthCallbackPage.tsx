import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { AuthLayout } from '@/src/auth/components/AuthLayout';
import { useAuth } from '@/src/auth/context/AuthContext';
import { Button } from '@/src/shared/components/ui/button';

export function AuthCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { completeOAuthCallback, refreshSession } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const oauthError = searchParams.get('error');
    if (oauthError) {
      setErrorMessage(oauthError);
      return;
    }

    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const provider = searchParams.get('provider');

    let active = true;

    if (code && state) {
      completeOAuthCallback(state, code)
        .then(() => {
          if (active) {
            navigate('/', { replace: true });
          }
        })
        .catch((err) => {
          if (active) {
            setErrorMessage(
              err instanceof Error ? err.message : 'Unable to complete authentication callback.'
            );
          }
        });
    } else if (provider) {
      refreshSession()
        .then((session) => {
          if (!active) return;
          if (session) {
            navigate('/', { replace: true });
          } else {
            setErrorMessage('Unable to verify your session. Please sign in again.');
          }
        })
        .catch((err) => {
          if (active) {
            setErrorMessage(
              err instanceof Error ? err.message : 'Unable to verify your session.'
            );
          }
        });
    } else {
      setErrorMessage('Missing authorization code or state parameter.');
    }

    return () => {
      active = false;
    };
  }, [completeOAuthCallback, navigate, refreshSession, searchParams]);

  return (
    <AuthLayout
      title={errorMessage ? 'Authentication failed' : 'Completing sign in'}
      subtitle={
        errorMessage
          ? 'Please return to sign in and try again.'
          : 'Exchanging your authorization code for a session token.'
      }
    >
      {errorMessage ? (
        <div className="space-y-4">
          <div
            role="alert"
            className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <Button asChild className="h-10 w-full">
            <Link to="/login">Back to sign in</Link>
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-600 dark:text-zinc-300">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Verifying session...</span>
        </div>
      )}
    </AuthLayout>
  );
}
