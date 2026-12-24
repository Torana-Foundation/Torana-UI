import * as React from 'react';
import { ThemeToggle } from '@/src/shared/components/common/ThemeToggle';
import { TORANA_LOGO_BLUE_SRC, TORANA_LOGO_SRC } from '@/src/shared/components/common/ToranaLogo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="torana-auth-canvas relative flex min-h-screen items-center justify-center px-4 py-10 text-slate-900 sm:px-8 lg:px-12 dark:text-zinc-100">
      <div className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="animate-page-enter flex w-full max-w-6xl flex-col items-center justify-center gap-10 lg:flex-row lg:gap-16 xl:gap-24">
        {/* Left section: Crisp blue-only Torana emblem in light mode, original mark in dark mode */}
        <div className="flex w-full max-w-[460px] flex-col items-center justify-center select-none lg:flex-1">
          <img
            src={TORANA_LOGO_BLUE_SRC}
            alt="Torana"
            className="h-40 w-40 object-contain sm:h-52 sm:w-52 lg:h-[320px] lg:w-[320px] dark:hidden"
          />
          <div className="hidden items-center justify-center rounded-3xl bg-black p-6 dark:flex lg:p-8">
            <img
              src={TORANA_LOGO_SRC}
              alt="Torana"
              className="h-40 w-40 object-contain sm:h-52 sm:w-52 lg:h-[310px] lg:w-[310px]"
            />
          </div>
        </div>

        {/* Subtle divider */}
        <div className="h-px w-24 shrink-0 bg-gradient-to-r from-transparent via-slate-300 to-transparent lg:hidden dark:via-zinc-700/80" aria-hidden="true" />
        <div className="hidden h-72 w-px shrink-0 bg-gradient-to-b from-transparent via-slate-200 to-transparent lg:block dark:via-zinc-800" aria-hidden="true" />

        {/* Right section: Authentication form */}
        <div className="w-full max-w-[440px] shrink-0 space-y-5">
          <div className="rounded-2xl border border-[#DCE5F2] bg-white p-6 shadow-[0_12px_36px_-18px_rgba(15,23,42,0.14)] sm:p-8 dark:border-[#272730] dark:bg-[#17171C] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.05)_inset]">
            <div className="mb-6">
              <div className="font-display text-xs font-semibold tracking-[0.06em] text-[#0057FF] dark:text-zinc-400">
                Torana
              </div>
              <h1 className="mt-1.5 font-display text-[clamp(1.35rem,1.8vw,1.65rem)] font-semibold tracking-tight text-slate-900 [text-wrap:balance] dark:text-white">
                {title}
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">{subtitle}</p>
            </div>

            {children}
          </div>

          {footer && <div className="text-center text-sm text-slate-600 dark:text-zinc-400">{footer}</div>}

          <p className="text-center text-xs text-slate-400 dark:text-zinc-500">
            Torana · Federated SSO &amp; OAuth2
          </p>
        </div>
      </div>
    </div>
  );
}
