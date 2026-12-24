import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Shield, type LucideIcon } from 'lucide-react';
import { ThemeToggle } from '@/src/shared/components/common/ThemeToggle';
import { ToranaLogo } from '@/src/shared/components/common/ToranaLogo';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent } from '@/src/shared/components/ui/card';
import { useAuth } from '@/src/auth/context/AuthContext';

interface ProductWorkspacePageProps {
  title: string;
  description: string;
  endpointHint: string;
  capabilities: string[];
  icon: LucideIcon;
}

export function ProductWorkspacePage({
  title,
  description,
  endpointHint,
  capabilities,
  icon: Icon,
}: ProductWorkspacePageProps) {
  const { operator, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="torana-canvas flex min-h-screen flex-col text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-[#D2DCEB] bg-white/95 text-slate-900 backdrop-blur-md dark:border-[#26262F] dark:bg-[#121216]/95 dark:text-white">
        <div className="mx-auto flex h-14 w-full max-w-[1680px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2.5 text-sm">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-slate-600 transition-colors hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            >
              <ToranaLogo size="sm" variant="framed" className="ring-[#0057FF]/35 dark:ring-[#0057FF]/45" />
              <span className="font-display font-semibold tracking-tight text-slate-900 dark:text-white">
                Torana
              </span>
            </Link>
            <span className="text-slate-300 dark:text-slate-500" aria-hidden="true">/</span>
            <span className="font-medium text-slate-800 dark:text-slate-200">{title}</span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />

            <span className="h-4 w-px bg-[#D2DCEB] dark:bg-[#282832]" aria-hidden="true" />

            <Link
              to="/profile"
              title={operator?.email ? `${operator.email} — View user information` : 'View user information'}
              aria-label={`View user information for ${operator?.name ?? 'IAM Admin'}`}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-slate-200 dark:hover:bg-[#24242C] dark:hover:text-white dark:focus-visible:ring-zinc-400"
            >
              <Shield className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span className="hidden max-w-[140px] truncate sm:inline">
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

      <main className="animate-page-enter mx-auto w-full max-w-[1680px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="mb-6 flex flex-col gap-4 border-b border-[#D2DCEB] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-[#282832]">
          <div>
            <h1 className="font-display text-[clamp(1.45rem,1.9vw,2rem)] font-semibold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {description}
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link to="/">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All workspaces
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C6D6F6] bg-[#EBF2FE] text-[#0057FF] dark:border-[#30303B] dark:bg-[#141418] dark:text-zinc-300">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1 space-y-5">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {title} ready for Spring Boot integration
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Workspace route is active and ready to connect to{' '}
                    <code className="font-mono text-xs font-medium text-[#0057FF] dark:text-zinc-200">
                      {endpointHint}
                    </code>
                    .
                  </p>
                </div>

                <div className="border-t border-[#DCE5F2] pt-5 dark:border-[#282832]">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Module scope
                  </p>
                  <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-200">
                    {capabilities.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0057FF]/70 dark:bg-zinc-400"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
