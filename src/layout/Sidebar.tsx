import { Link, NavLink } from 'react-router-dom';
import { LayoutGrid, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { ToranaLogo } from '@/src/components/common/ToranaLogo';
import { NAVIGATION_GROUPS } from '@/src/config/navigation';
import { API_CONFIG } from '@/src/services/apiClient';
import { cn } from '@/src/lib/utils';

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

export function Sidebar({ collapsed = false, onToggleCollapse, onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-[#E3EAF4] text-slate-800 select-none dark:bg-sidebar dark:text-slate-200">
      {/* Brand header — kept in obsidian-navy synced with Torana logo */}
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-[#1A2A4A] bg-[#070B14] px-4 text-white',
          collapsed ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5 overflow-hidden">
          <ToranaLogo size="sm" variant="framed" className="ring-[#0057FF]/45" />
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <div className="font-display truncate text-sm font-semibold tracking-tight text-white">
                Torana
              </div>
              <div className="truncate text-[11px] text-blue-300/90">Identity</div>
            </div>
          )}
        </Link>

        {onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden rounded-md p-1.5 text-slate-300 transition-colors hover:bg-[#13203B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 lg:inline-flex"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {NAVIGATION_GROUPS.map((group) => (
          <div key={group.groupLabel}>
            {!collapsed && (
              <div className="mb-1.5 px-2.5 text-[11px] font-semibold tracking-wide text-slate-600 dark:text-slate-400">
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
                      end={item.path === '/identity'}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF]',
                          collapsed && 'justify-center px-2',
                          isActive
                            ? 'bg-[#0057FF] text-white shadow-xs dark:bg-sidebar-active dark:text-white dark:shadow-none'
                            : 'text-slate-700 hover:bg-[#D5E0F0] hover:text-slate-950 dark:text-slate-300 dark:hover:bg-sidebar-hover dark:hover:text-white'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0 transition-colors',
                              isActive
                                ? 'text-white dark:text-blue-400'
                                : 'text-slate-500 group-hover:text-[#0057FF] dark:text-slate-400 dark:group-hover:text-slate-200'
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

      {/* Footer: switch workspace + environment */}
      <div className="shrink-0 space-y-2 border-t border-[#C7D3E6] p-3 dark:border-sidebar-border">
        <Link
          to="/"
          onClick={onNavigate}
          title={collapsed ? 'All workspaces' : undefined}
          className={cn(
            'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-[#D5E0F0] hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-slate-300 dark:hover:bg-sidebar-hover dark:hover:text-white',
            collapsed && 'justify-center px-2'
          )}
        >
          <LayoutGrid className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          {!collapsed && <span>All workspaces</span>}
        </Link>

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
