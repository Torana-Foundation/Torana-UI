import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, Shield, type LucideIcon } from 'lucide-react';
import { ThemeToggle } from '@/src/components/common/ThemeToggle';
import { ToranaLogo } from '@/src/components/common/ToranaLogo';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { useAuth } from '@/src/context/AuthContext';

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
    <div className="flex min-h-screen flex-col bg-[#EDF2F8] text-slate-900 dark:bg-[#091428] dark:text-white">
      <header className="border-b border-[#1A2A4A] bg-[#070B14] text-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5 text-sm">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-slate-300 transition-colors hover:text-white"
            >
              <ToranaLogo size="sm" variant="framed" className="ring-[#0057FF]/45" />
              <span className="font-display font-semibold tracking-tight text-white">
                Torana
              </span>
            </Link>
            <span className="text-slate-500" aria-hidden="true">/</span>
            <span className="font-medium text-slate-200">{title}</span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />

            <span className="h-4 w-px bg-[#1A2A4A]" aria-hidden="true" />

            <Link
              to="/profile"
              title={operator?.email ? `${operator.email} — View user information` : 'View user information'}
              aria-label={`View user information for ${operator?.name ?? 'IAM Admin'}`}
              className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors hover:bg-[#13203B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Shield className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span className="hidden max-w-[140px] truncate sm:inline">
                {operator?.name ?? 'IAM Admin'}
              </span>
            </Link>

            <span className="h-4 w-px bg-[#1A2A4A]" aria-hidden="true" />

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                void logout().then(() => navigate('/login', { replace: true }));
              }}
              className="h-8 px-2.5 text-xs text-slate-200 hover:bg-[#13203B] hover:text-white dark:text-slate-200 dark:hover:bg-[#13203B] dark:hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 border-b border-[#CBD6E6] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-[#1E3052]">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{description}</p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link to="/">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All workspaces
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#BFD1F6] bg-[#E6EFFD] text-[#0057FF] dark:border-[#21365D] dark:bg-[#0B172E] dark:text-blue-400">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1 space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {title} ready for Spring Boot integration
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                    Workspace route is active and ready to connect to{' '}
                    <code className="font-mono text-xs font-medium text-[#0057FF] dark:text-blue-300">
                      {endpointHint}
                    </code>
                    .
                  </p>
                </div>

                <div className="border-t border-slate-200 pt-4 dark:border-[#1E3052]">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Module scope
                  </p>
                  <ul className="mt-2 grid grid-cols-1 gap-2 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-200">
                    {capabilities.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0057FF]/70 dark:bg-blue-400/70"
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
