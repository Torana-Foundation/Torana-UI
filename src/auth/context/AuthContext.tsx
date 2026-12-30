import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '@/src/auth/services/authService';
import { registerUnauthorizedHandler } from '@/src/shared/config/apiConfig';
import type {
  AuthProviderType,
  ConsoleOperator,
  EmailLoginPayload,
  SignUpPayload,
} from '@/src/auth/types/auth';

interface AuthContextValue {
  operator: ConsoleOperator | null;
  name: string | null;
  email: string | null;
  isLoading: boolean;
  loginWithEmail: (payload: EmailLoginPayload) => Promise<void>;
  signUpWithEmail: (payload: SignUpPayload) => Promise<void>;
  loginWithProvider: (provider: Extract<AuthProviderType, 'torana' | 'google' | 'github'>) => Promise<void>;
  completeOAuthCallback: (state: string, code: string) => Promise<void>;
  refreshSession: () => Promise<ConsoleOperator | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [operator, setOperator] = useState<ConsoleOperator | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      authService.clearSession();
      setOperator(null);
    });

    return () => {
      registerUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    let active = true;
    authService
      .getSession()
      .then((session) => {
        if (active) {
          setOperator(session);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const loginWithEmail = useCallback(async (payload: EmailLoginPayload) => {
    const nextOperator = await authService.loginWithEmail(payload);
    setOperator(nextOperator);
  }, []);

  const signUpWithEmail = useCallback(async (payload: SignUpPayload) => {
    const nextOperator = await authService.signUpWithEmail(payload);
    setOperator(nextOperator);
  }, []);

  const loginWithProvider = useCallback(
    async (provider: Extract<AuthProviderType, 'torana' | 'google' | 'github'>) => {
      const nextOperator = await authService.loginWithOAuthProvider(provider);
      if (nextOperator) {
        setOperator(nextOperator);
      }
    },
    []
  );

  const completeOAuthCallback = useCallback(async (state: string, code: string) => {
    const nextOperator = await authService.handleCallback(state, code);
    setOperator(nextOperator);
  }, []);

  const refreshSession = useCallback(async () => {
    const nextOperator = await authService.getSession();
    setOperator(nextOperator);
    return nextOperator;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setOperator(null);
  }, []);

  const value = useMemo(
    () => ({
      operator,
      name: operator?.name ?? null,
      email: operator?.email ?? null,
      isLoading,
      loginWithEmail,
      signUpWithEmail,
      loginWithProvider,
      completeOAuthCallback,
      refreshSession,
      logout,
    }),
    [operator, isLoading, loginWithEmail, signUpWithEmail, loginWithProvider, completeOAuthCallback, refreshSession, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
