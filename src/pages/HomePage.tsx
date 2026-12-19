import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Compass,
  Hammer,
  LogOut,
  PlugZap,
  Shield,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { ThemeToggle } from '@/src/components/common/ThemeToggle';
import { ToranaLogo } from '@/src/components/common/ToranaLogo';
import { Button } from '@/src/components/ui/button';
import { useAuth } from '@/src/context/AuthContext';

interface ProductTile {
  id: string;
  name: string;
  description: string;
  to: string;
  icon: LucideIcon;
}

const TORANA_TILES: ProductTile[] = [
  {
    id: 'forge',
    name: 'Torana Forge',
    description: 'Build, package, and deploy identity extensions and policy workflows.',
    to: '/forge',
    icon: Hammer,
  },
  {
    id: 'identity',
    name: 'Torana Identity',
    description: 'Manage organizations, users, roles, SSO providers, tokens, and audit logs.',
    to: '/identity',
    icon: ShieldCheck,
  },
  {
    id: 'connect',
    name: 'Torana Connect',
    description: 'Integrate upstream OIDC, SAML 2.0, SCIM, and enterprise directories.',
    to: '/connect',
    icon: PlugZap,
  },
  {
    id: 'discovery',
    name: 'Torana Discovery',
    description: 'Inspect OIDC discovery metadata, JWKS keys, and service topology.',
    to: '/discovery',
    icon: Compass,
  },
  {
    id: 'events',
    name: 'Torana Events',
    description: 'Stream real-time authentication webhooks and audit event pipelines.',
    to: '/events',
    icon: Zap,
  },
];

export function HomePage() {
  const { operator, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-[#EDF2F8] text-slate-900 dark:bg-[#091428] dark:text-white">
      {/* Top bar synced with Torana logo obsidian-navy */}
      <header className="border-b border-[#1A2A4A] bg-[#070B14] text-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ToranaLogo size="sm" variant="framed" className="ring-[#0057FF]/45" />
            <span className="font-display text-sm font-semibold tracking-tight text-white">
              Torana
            </span>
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
              <span className="hidden max-w-[160px] truncate sm:inline">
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

      {/* Cool ice-slate workspace in light mode / Navy workspace in dark mode */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Select a workspace
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Choose a Torana platform module to continue.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TORANA_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.id}
                to={tile.to}
                className="group flex flex-col justify-between rounded-lg border border-[#CFD9E8] bg-[#F9FBFE] p-6 text-slate-900 shadow-[0_1px_2px_rgba(7,11,20,0.06)] transition-colors duration-150 hover:border-[#0057FF] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:border-[#233A66] dark:bg-[#112242] dark:text-white dark:shadow-none dark:hover:border-[#365896] dark:hover:bg-[#162C54] dark:focus-visible:ring-blue-400"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#BFD1F6] bg-[#E6EFFD] text-[#0057FF] transition-colors group-hover:border-[#0057FF]/50 group-hover:bg-[#DCE8FD] dark:border-[#2A4578] dark:bg-[#0B172E] dark:text-[#60A5FA] dark:group-hover:border-blue-400/50 dark:group-hover:text-blue-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <h2 className="mt-4 font-display text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                    {tile.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {tile.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-1 text-xs font-medium text-[#0057FF] group-hover:text-[#0046D5] dark:text-blue-300 dark:group-hover:text-white">
                  <span>Open</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
