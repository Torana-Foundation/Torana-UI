import { Loader2 } from 'lucide-react';
import { TORANA_LOGO_BLUE_SRC, TORANA_LOGO_SRC } from '@/src/shared/components/common/ToranaLogo';
import { Button } from '@/src/shared/components/ui/button';
import type { AuthProviderType } from '@/src/auth/types/auth';

interface SocialLoginButtonsProps {
  pendingProvider: AuthProviderType | null;
  disabled?: boolean;
  onSelectProvider: (provider: 'torana' | 'google' | 'github') => void;
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.49 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.04v3.14C3.05 21.14 7.21 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.03 14.02c-.25-.73-.39-1.52-.39-2.32s.14-1.59.39-2.32V6.24H1.04C.38 7.56 0 9.04 0 11.7s.38 4.14 1.04 5.46l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.86 1.04 7.06l3.99 3.14c.98-2.94 3.73-5.45 6.97-5.45z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="h-4 w-4 shrink-0 fill-slate-900 dark:fill-white" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"
      />
    </svg>
  );
}

const SSO_BUTTON_CLASS =
  'h-10 w-full justify-center border-[#C9D5E8] bg-white font-medium text-slate-800 hover:bg-slate-50 hover:text-slate-950 focus-visible:ring-[#0057FF] focus-visible:ring-offset-0 dark:border-[#30303B] dark:bg-[#111115] dark:text-zinc-100 dark:hover:bg-[#24242C] dark:hover:text-white dark:focus-visible:ring-zinc-400 dark:focus-visible:ring-offset-[#17171C]';

export function SocialLoginButtons({
  pendingProvider,
  disabled = false,
  onSelectProvider,
}: SocialLoginButtonsProps) {
  return (
    <div className="space-y-2.5">
      <Button
        type="button"
        variant="outline"
        className={SSO_BUTTON_CLASS}
        disabled={disabled || pendingProvider !== null}
        onClick={() => onSelectProvider('torana')}
      >
        {pendingProvider === 'torana' ? (
          <Loader2 className="h-4 w-4 animate-spin text-neutral-400" aria-hidden="true" />
        ) : (
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-transparent p-[1px] dark:bg-black">
            <img src={TORANA_LOGO_BLUE_SRC} alt="" className="h-full w-full object-contain dark:hidden" aria-hidden="true" />
            <img src={TORANA_LOGO_SRC} alt="" className="hidden h-full w-full object-contain dark:block" aria-hidden="true" />
          </span>
        )}
        <span>Continue with Torana</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        className={SSO_BUTTON_CLASS}
        disabled={disabled || pendingProvider !== null}
        onClick={() => onSelectProvider('google')}
      >
        {pendingProvider === 'google' ? (
          <Loader2 className="h-4 w-4 animate-spin text-neutral-400" aria-hidden="true" />
        ) : (
          <GoogleIcon />
        )}
        <span>Continue with Google</span>
      </Button>

      <Button
        type="button"
        variant="outline"
        className={SSO_BUTTON_CLASS}
        disabled={disabled || pendingProvider !== null}
        onClick={() => onSelectProvider('github')}
      >
        {pendingProvider === 'github' ? (
          <Loader2 className="h-4 w-4 animate-spin text-neutral-400" aria-hidden="true" />
        ) : (
          <GitHubIcon />
        )}
        <span>Continue with GitHub</span>
      </Button>
    </div>
  );
}
