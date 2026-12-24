import { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
} from 'lucide-react';
import { SidebarWorkspaceSwitcher } from '@/src/shared/components/common/SidebarWorkspaceSwitcher';
import { ThemeToggle } from '@/src/shared/components/common/ThemeToggle';
import { ToranaLogo } from '@/src/shared/components/common/ToranaLogo';
import { Button } from '@/src/shared/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/src/shared/components/ui/sheet';
import { useAuth } from '@/src/auth/context/AuthContext';
import { cn } from '@/src/shared/lib/utils';
import { API_CONFIG } from '@/src/shared/services/apiClient';

interface ForgeSidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

const FORGE_NAV_GROUPS = [
  {
    groupLabel: 'Projects',
    items: [
      {
        label: 'All Projects',
        path: '/forge',
        icon: FolderKanban,
        end: true,
      },
    ],
  },
] as const;

function ForgeSidebar({ collapsed = false, onToggleCollapse, onNavigate }: ForgeSidebarProps) {
  return (
    <div className="flex h-full flex-col bg-[#E8EEF6] text-slate-800 select-none dark:bg-sidebar dark:text-slate-200">
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-[#D2DCEB] bg-white px-4 text-slate-900 dark:border-[#26262F] dark:bg-[#121216] dark:text-white',
          collapsed ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <Link to="/forge" onClick={onNavigate} className="flex items-center gap-2.5 overflow-hidden">
          <ToranaLogo size="sm" variant="framed" className="ring-[#0057FF]/35 dark:ring-[#0057FF]/45" />
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <div className="font-display truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                Torana
              </div>
              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">Forge</div>
            </div>
          )}
        </Link>

        {onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden rounded-md p-1.5 text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-slate-300 dark:hover:bg-[#24242C] dark:hover:text-white dark:focus-visible:ring-zinc-400 lg:inline-flex"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Torana Forge navigation">
        {FORGE_NAV_GROUPS.map((group) => (
          <div key={group.groupLabel}>
            {!collapsed && (
              <div className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-[0.02em] text-slate-500 dark:text-slate-400">
                {group.groupLabel}
              </div>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      end={item.end}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-[color,background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:focus-visible:ring-zinc-400',
                          collapsed && 'justify-center px-2',
                          isActive
                            ? 'bg-[#0057FF] text-white shadow-[0_1px_2px_rgba(0,87,255,0.25),0_4px_12px_-4px_rgba(0,87,255,0.45)] dark:bg-[#272730] dark:text-white dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]'
                            : 'text-slate-700 hover:bg-[#DAE4F2] hover:text-slate-950 dark:text-zinc-400 dark:hover:bg-sidebar-hover dark:hover:text-white'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0 transition-colors duration-150',
                              isActive
                                ? 'text-white dark:text-white'
                                : 'text-slate-500 group-hover:text-[#0057FF] dark:text-zinc-500 dark:group-hover:text-zinc-200'
                            )}
                            aria-hidden="true"
                          />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-2 border-t border-[#C7D3E6] p-3 dark:border-sidebar-border">
        <SidebarWorkspaceSwitcher
          currentWorkspaceId="forge"
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        {collapsed && onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="flex w-full items-center justify-center rounded-md p-2 text-slate-600 transition-colors hover:bg-[#D5E0F0] hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-slate-400 dark:hover:bg-sidebar-hover dark:hover:text-white dark:focus-visible:ring-zinc-400"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        ) : (
          <div className="flex items-center justify-between px-2 py-1 text-xs">
            <span className="text-slate-600 dark:text-slate-400">Environment</span>
            <span className="font-mono text-[11px] font-medium text-slate-800 dark:text-slate-200">
              {API_CONFIG.environment}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function ForgeShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { operator, logout } = useAuth();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const currentTitle = useMemo(() => {
    if (pathname === '/forge/projects/new') return 'Create Project';
    return 'All Projects';
  }, [pathname]);

  return (
    <div className="torana-canvas flex min-h-screen text-slate-900 dark:text-slate-100">
      <aside
        className={cn(
          'hidden shrink-0 border-r border-[#CFD9E8] bg-[#E8EEF6]/90 backdrop-blur-sm transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:block dark:border-[#282832] dark:bg-sidebar/95',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <div className="sticky top-0 h-screen">
          <ForgeSidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          />
        </div>
      </aside>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent aria-describedby="forge-mobile-nav-desc">
          <SheetTitle className="sr-only">Torana Forge navigation</SheetTitle>
          <SheetDescription id="forge-mobile-nav-desc" className="sr-only">
            Navigate between Torana Forge sections
          </SheetDescription>
          <ForgeSidebar onNavigate={() => setMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#D2DCEB] bg-white/95 px-4 text-slate-900 backdrop-blur-md sm:px-6 lg:px-8 xl:px-10 dark:border-[#26262F] dark:bg-[#121216]/95 dark:text-white">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileNavOpen(true)}
              className="text-slate-700 hover:bg-slate-100 hover:text-slate-950 lg:hidden dark:text-slate-200 dark:hover:bg-[#24242C] dark:hover:text-white"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm whitespace-nowrap">
              <Link to="/" className="hidden text-slate-500 transition-colors hover:text-slate-900 sm:inline dark:text-slate-300 dark:hover:text-white">
                Torana
              </Link>
              <span className="hidden text-slate-300 sm:inline dark:text-slate-500" aria-hidden="true">/</span>
              <Link
                to="/forge"
                className="hidden text-slate-500 transition-colors hover:text-slate-900 md:inline dark:text-slate-300 dark:hover:text-white"
              >
                Torana Forge
              </Link>
              <span className="hidden text-slate-300 md:inline dark:text-slate-500" aria-hidden="true">/</span>
              <span className="truncate font-display font-semibold text-slate-900 dark:text-white">{currentTitle}</span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <ThemeToggle />

            <span className="hidden h-4 w-px bg-[#D2DCEB] sm:inline-block dark:bg-[#282832]" aria-hidden="true" />

            <Link
              to="/profile"
              title={operator?.email ? `${operator.email} — View user information` : 'View user information'}
              aria-label={`View user information for ${operator?.name ?? 'IAM Admin'}`}
              className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-slate-200 dark:hover:bg-[#24242C] dark:hover:text-white dark:focus-visible:ring-zinc-400"
            >
              <Shield className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span className="hidden max-w-[140px] truncate sm:inline">
                {operator?.name ?? 'IAM Admin'}
              </span>
            </Link>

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
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
          <div key={pathname} className="animate-page-enter w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
