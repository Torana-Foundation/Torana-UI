import { useMemo, useRef, useState } from 'react';
import { LogOut, Menu, Search, Shield, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { ThemeToggle } from '@/src/components/common/ThemeToggle';
import { ALL_NAV_ITEMS, ROUTE_TITLES } from '@/src/config/navigation';
import { useAuth } from '@/src/context/AuthContext';
import { API_CONFIG } from '@/src/services/apiClient';
import { getMockOrganizations } from '@/src/mocks/organizationsMock';

interface TopbarProps {
  onOpenMobileNav: () => void;
}

interface SearchResult {
  id: string;
  label: string;
  meta: string;
  path: string;
}

export function Topbar({ onOpenMobileNav }: TopbarProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { operator, logout } = useAuth();
  const currentTitle =
    ROUTE_TITLES[pathname] ?? (pathname === '/profile' ? 'User Profile' : 'Console');

  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const searchIndex = useMemo<SearchResult[]>(() => {
    const organizations = getMockOrganizations();
    return [
      ...ALL_NAV_ITEMS.map((item) => ({
        id: `nav-${item.path}`,
        label: item.label,
        meta: 'Module',
        path: item.path,
      })),
      ...organizations.map((org) => ({
        id: `org-${org.id}`,
        label: org.name,
        meta: `Organization · ${org.domain}`,
        path: '/organizations',
      })),
    ];
  }, []);

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return searchIndex
      .filter((entry) => entry.label.toLowerCase().includes(q) || entry.meta.toLowerCase().includes(q))
      .slice(0, 6);
  }, [query, searchIndex]);

  const handleSelect = (path: string) => {
    setQuery('');
    setFocused(false);
    navigate(path);
  };

  const showDropdown = focused && query.trim().length > 0;

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#1A2A4A] bg-[#070B14] px-4 text-white sm:px-6">
      {/* Zone 1: Mobile toggle + Breadcrumb */}
      <div className="flex min-w-0 items-center gap-2.5">
        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenMobileNav}
          className="text-slate-200 hover:bg-[#13203B] hover:text-white lg:hidden dark:text-slate-200 dark:hover:bg-[#13203B] dark:hover:text-white"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm whitespace-nowrap">
          <Link to="/" className="hidden text-slate-300 transition-colors hover:text-white sm:inline">
            Torana
          </Link>
          <span className="hidden text-slate-500 sm:inline" aria-hidden="true">/</span>
          <Link
            to="/identity"
            className="hidden text-slate-300 transition-colors hover:text-white md:inline"
          >
            Torana Identity
          </Link>
          <span className="hidden text-slate-500 md:inline" aria-hidden="true">/</span>
          <span className="truncate font-display font-semibold text-white">{currentTitle}</span>
        </nav>
      </div>

      {/* Zone 2: Working Quick Search, Theme Toggle, Mode & Operator */}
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
            placeholder="Jump to module or tenant..."
            aria-label="Jump to module or tenant"
            className="h-9 border-[#1E2E4F] bg-[#0B1222] pr-8 pl-8 text-xs text-white placeholder:text-slate-400 focus-visible:ring-[#0057FF] focus-visible:ring-offset-[#070B14] dark:border-[#1E2E4F] dark:bg-[#0B1222] dark:text-white dark:placeholder:text-slate-400"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-2 rounded p-0.5 text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {showDropdown && (
            <div
              role="listbox"
              aria-label="Search results"
              className="absolute right-0 top-10 z-50 w-72 overflow-hidden rounded-lg border border-[#1E2E4F] bg-[#0B1222] py-1 shadow-xl"
            >
              {filteredResults.length === 0 ? (
                <div className="px-3 py-3 text-xs text-slate-300">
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
                    className="flex w-full flex-col items-start px-3 py-2 text-left transition-colors hover:bg-[#13203B] focus-visible:bg-[#13203B] focus-visible:outline-none"
                  >
                    <span className="text-xs font-medium text-white">{result.label}</span>
                    <span className="text-[11px] text-slate-300">{result.meta}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <ThemeToggle />

        <span className="hidden h-4 w-px bg-[#1A2A4A] sm:inline-block" aria-hidden="true" />

        <span className="hidden text-xs text-slate-300 whitespace-nowrap sm:inline">
          {API_CONFIG.useMocks ? 'Mock data' : 'Spring API'}
        </span>

        <span className="hidden h-4 w-px bg-[#1A2A4A] sm:inline-block" aria-hidden="true" />

        {/* Clickable operator profile link; session lifecycle stays in backend BFF */}
        <Link
          to="/profile"
          title={operator?.email ? `${operator.email} — View user information` : 'View user information'}
          aria-label={`View user information for ${operator?.name ?? 'IAM Admin'}`}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap text-slate-200 transition-colors hover:bg-[#162A4F] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <Shield className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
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
          className="h-8 px-2.5 text-xs text-slate-200 hover:bg-[#162A4F] hover:text-white dark:text-slate-200 dark:hover:bg-[#162A4F] dark:hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
