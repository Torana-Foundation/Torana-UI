import { useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shield,
  X,
} from 'lucide-react';
import { SidebarWorkspaceSwitcher } from '@/src/shared/components/common/SidebarWorkspaceSwitcher';
import { ThemeToggle } from '@/src/shared/components/common/ThemeToggle';
import { ToranaLogo } from '@/src/shared/components/common/ToranaLogo';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/src/shared/components/ui/sheet';
import {
  ALL_CONNECT_NAV_ITEMS,
  CONNECT_NAVIGATION_GROUPS,
  CONNECT_ROUTE_TITLES,
} from '@/src/connect/config/connectNavigation';
import { useAuth } from '@/src/auth/context/AuthContext';
import { useConnectApplications } from '@/src/connect/hooks/useConnect';
import { cn } from '@/src/shared/lib/utils';
import { API_CONFIG } from '@/src/shared/services/apiClient';

interface ConnectSidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

function ConnectSidebar({ collapsed = false, onToggleCollapse, onNavigate }: ConnectSidebarProps) {
  return (
    <div className="flex h-full flex-col bg-[#E8EEF6] text-slate-800 select-none dark:bg-sidebar dark:text-slate-200">
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-[#D2DCEB] bg-white px-4 text-slate-900 dark:border-[#26262F] dark:bg-[#121216] dark:text-white',
          collapsed ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <Link to="/connect" onClick={onNavigate} className="flex items-center gap-2.5 overflow-hidden">
          <ToranaLogo size="sm" variant="framed" className="ring-[#0057FF]/35 dark:ring-[#0057FF]/45" />
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <div className="font-display truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                Torana
              </div>
              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">Connect</div>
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

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Torana Connect navigation">
        {CONNECT_NAVIGATION_GROUPS.map((group) => (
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
                      end={item.path === '/connect'}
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
          currentWorkspaceId="connect"
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        {collapsed && onToggleCollapse ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="flex w-full items-center justify-center rounded-md p-2 text-slate-600 transition-colors hover:bg-[#D5E0F0] hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-slate-400 dark:hover:bg-sidebar-hover dark:hover:text-white"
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

export function ConnectShell() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { operator, logout } = useAuth();
  const { data: apps = [] } = useConnectApplications();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentTitle = useMemo(() => {
    if (CONNECT_ROUTE_TITLES[pathname]) return CONNECT_ROUTE_TITLES[pathname];
    if (pathname === '/connect/applications/new') return 'Create Application';
    if (pathname.startsWith('/connect/applications/')) {
      const id = pathname.replace('/connect/applications/', '');
      const found = apps.find((a) => a.id === id || a.appId === id);
      return found ? found.name : 'Application Workspace';
    }
    return 'Connect';
  }, [pathname, apps]);

  const searchIndex = useMemo(
    () => [
      ...ALL_CONNECT_NAV_ITEMS.map((item) => ({
        id: `nav-${item.path}`,
        label: item.label,
        meta: 'Connect module',
        path: item.path,
      })),
      ...apps.map((app) => ({
        id: `app-${app.id}`,
        label: app.name,
        meta: `Application · ${app.appId}`,
        path: `/connect/applications/${app.id}`,
      })),
    ],
    [apps]
  );

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchIndex
      .filter((entry) => entry.label.toLowerCase().includes(q) || entry.meta.toLowerCase().includes(q))
      .slice(0, 7);
  }, [query, searchIndex]);

  const handleSelect = (path: string) => {
    setQuery('');
    setFocused(false);
    navigate(path);
  };

  return (
    <div className="torana-canvas flex min-h-screen text-slate-900 dark:text-slate-100">
      <aside
        className={cn(
          'hidden shrink-0 border-r border-[#CFD9E8] bg-[#E8EEF6]/90 backdrop-blur-sm transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:block dark:border-[#282832] dark:bg-sidebar/95',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <div className="sticky top-0 h-screen">
          <ConnectSidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          />
        </div>
      </aside>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent aria-describedby="connect-mobile-nav-desc">
          <SheetTitle className="sr-only">Torana Connect navigation</SheetTitle>
          <SheetDescription id="connect-mobile-nav-desc" className="sr-only">
            Navigate between Torana Connect modules
          </SheetDescription>
          <ConnectSidebar onNavigate={() => setMobileNavOpen(false)} />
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
                to="/connect"
                className="hidden text-slate-500 transition-colors hover:text-slate-900 md:inline dark:text-slate-300 dark:hover:text-white"
              >
                Torana Connect
              </Link>
              <span className="hidden text-slate-300 md:inline dark:text-slate-500" aria-hidden="true">/</span>
              <span className="truncate font-display font-semibold text-slate-900 dark:text-white">{currentTitle}</span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <div
              ref={containerRef}
              className="relative hidden w-60 md:block lg:w-64"
              onBlur={(e) => {
                if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
                  setFocused(false);
                }
              }}
            >
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
              <Input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setQuery('');
                    setFocused(false);
                  } else if (e.key === 'Enter' && filteredResults.length > 0) {
                    handleSelect(filteredResults[0].path);
                  }
                }}
                placeholder="Jump to module or app..."
                aria-label="Jump to module or app"
                className="h-9 border-[#C9D5E8] bg-[#F5F8FC] pr-8 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus-visible:border-[#0057FF] focus-visible:bg-white focus-visible:ring-[#0057FF]/15 focus-visible:ring-offset-0 dark:border-[#282832] dark:bg-[#16161B] dark:text-white dark:placeholder:text-zinc-500 dark:focus-visible:border-zinc-400 dark:focus-visible:bg-[#16161B] dark:focus-visible:ring-zinc-400/20 dark:focus-visible:ring-offset-[#121216]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {focused && query.trim().length > 0 && (
                <div
                  role="listbox"
                  aria-label="Search results"
                  className="absolute right-0 top-10 z-50 w-72 overflow-hidden rounded-lg border border-[#C9D5E8] bg-white py-1 shadow-xl dark:border-[#30303B] dark:bg-[#18181D]"
                >
                  {filteredResults.length === 0 ? (
                    <div className="px-3 py-3 text-xs text-slate-500 dark:text-slate-300">
                      No matches for &ldquo;{query.trim()}&rdquo;
                    </div>
                  ) : (
                    filteredResults.map((result) => (
                      <button
                        key={result.id}
                        type="button"
                        role="option"
                        aria-selected={false}
                        onClick={() => handleSelect(result.path)}
                        className="flex w-full flex-col items-start px-3 py-2 text-left transition-colors hover:bg-[#EEF4FE] focus-visible:bg-[#EEF4FE] focus-visible:outline-none dark:hover:bg-[#24242C] dark:focus-visible:bg-[#24242C]"
                      >
                        <span className="text-xs font-medium text-slate-900 dark:text-white">{result.label}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-300">{result.meta}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <ThemeToggle />

            <span className="hidden h-4 w-px bg-[#D2DCEB] sm:inline-block dark:bg-[#282832]" aria-hidden="true" />

            <span className="hidden text-xs text-slate-500 whitespace-nowrap sm:inline dark:text-slate-300">
              Placeholder mode
            </span>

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
