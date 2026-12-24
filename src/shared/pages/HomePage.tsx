import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LogOut, Shield } from 'lucide-react';
import { ThemeToggle } from '@/src/shared/components/common/ThemeToggle';
import { ToranaLogo } from '@/src/shared/components/common/ToranaLogo';
import { Button } from '@/src/shared/components/ui/button';
import { TORANA_WORKSPACES } from '@/src/shared/config/workspaces';
import { useAuth } from '@/src/auth/context/AuthContext';

export function HomePage() {
  const { operator, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="torana-canvas flex min-h-screen flex-col text-slate-900 dark:text-slate-100">
      {/* Frosted obsidian-navy header bar */}
      <header className="sticky top-0 z-30 border-b border-[#D2DCEB] bg-white/95 text-slate-900 backdrop-blur-md dark:border-[#26262F] dark:bg-[#121216]/95 dark:text-white">
        <div className="mx-auto flex h-14 w-full max-w-[1680px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2.5">
            <ToranaLogo size="sm" variant="framed" className="ring-[#0057FF]/35 dark:ring-[#0057FF]/45" />
            <span className="font-display text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
              Torana
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />

            <span className="h-4 w-px bg-[#D2DCEB] dark:bg-[#282832]" aria-hidden="true" />

            <Link
              to="/profile"
              title={operator?.email ? `${operator.email} — View user information` : 'View user information'}
              aria-label={`View user information for ${operator?.name ?? 'IAM Admin'}`}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-slate-200 dark:hover:bg-[#24242C] dark:hover:text-white dark:focus-visible:ring-zinc-400"
            >
              <Shield className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span className="hidden max-w-[160px] truncate sm:inline">
                {operator?.name ?? 'IAM Admin'}
              </span>
            </Link>

            <span className="h-4 w-px bg-[#D2DCEB] dark:bg-[#282832]" aria-hidden="true" />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                void logout().then(() => navigate('/login', { replace: true }));
              }}
              className="h-8 px-2.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-[#24242C] dark:hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Fluid workspace launcher */}
      <main className="animate-page-enter mx-auto flex w-full max-w-[1680px] flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <div className="mb-10">
          <h1 className="font-display text-[clamp(1.75rem,2.8vw,2.5rem)] leading-tight font-semibold tracking-tight text-slate-900 dark:text-white">
            Select a workspace
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-slate-600 dark:text-slate-300">
            Choose a Torana platform module to continue.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 min-[1500px]:grid-cols-5">
          {TORANA_WORKSPACES.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.id}
                to={tile.to}
                className="torana-card-interactive group flex flex-col justify-between rounded-2xl border border-[#D5DFEE] bg-white/95 p-6 text-slate-900 hover:-translate-y-1 hover:border-[#0057FF]/65 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] sm:p-7 dark:border-[#282832] dark:bg-[#18181D]/92 dark:text-white dark:hover:border-zinc-500 dark:hover:bg-[#24242C] dark:focus-visible:ring-zinc-400"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C6D6F6] bg-[#EBF2FE] text-[#0057FF] transition-colors duration-200 group-hover:border-[#0057FF]/50 group-hover:bg-[#DCE9FE] dark:border-[#30303B] dark:bg-[#141418] dark:text-zinc-200 dark:group-hover:border-zinc-500 dark:group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <h2 className="mt-5 font-display text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white">
                    {tile.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {tile.description}
                  </p>
                </div>

                <div className="mt-7 flex items-center gap-1.5 text-xs font-semibold text-[#0057FF] transition-colors group-hover:text-[#0046D5] dark:text-zinc-200 dark:group-hover:text-white">
                  <span>Open workspace</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
