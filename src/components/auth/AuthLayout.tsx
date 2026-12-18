import * as React from 'react';
import { TORANA_LOGO_SRC } from '@/src/components/common/ToranaLogo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-10 text-neutral-100 sm:px-8">
      <div className="flex w-full max-w-5xl flex-col items-center justify-center gap-8 lg:flex-row lg:gap-14">
        {/* Left section: Immersive Torana logo on matching #000000 canvas */}
        <div className="flex w-full max-w-[440px] flex-col items-center justify-center select-none lg:flex-1">
          <img
            src={TORANA_LOGO_SRC}
            alt="Torana"
            className="h-44 w-44 object-contain sm:h-56 sm:w-56 lg:h-[360px] lg:w-[360px]"
          />
        </div>

        {/* Small divider bar */}
        <div className="h-px w-24 shrink-0 bg-neutral-800 lg:hidden" aria-hidden="true" />
        <div className="hidden h-72 w-px shrink-0 bg-neutral-800 lg:block" aria-hidden="true" />

        {/* Right section: Authentication form */}
        <div className="w-full max-w-[420px] shrink-0 space-y-5">
          <div className="rounded-xl border border-neutral-800 bg-[#07090E] p-6 sm:p-8">
            <div className="mb-6">
              <div className="font-display text-xs font-semibold tracking-wider text-[#3B82F6]">
                Torana
              </div>
              <h1 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-white [text-wrap:balance]">
                {title}
              </h1>
              <p className="mt-1 text-sm text-neutral-400">{subtitle}</p>
            </div>

            {children}
          </div>

          {footer && <div className="text-center text-sm text-neutral-400">{footer}</div>}

          <p className="text-center text-xs text-neutral-500">
            Torana · Federated SSO &amp; OAuth2
          </p>
        </div>
      </div>
    </div>
  );
}
