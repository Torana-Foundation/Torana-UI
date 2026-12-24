import { Link, NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { SidebarWorkspaceSwitcher } from '@/src/shared/components/common/SidebarWorkspaceSwitcher';
import { ToranaLogo } from '@/src/shared/components/common/ToranaLogo';
import { NAVIGATION_GROUPS } from '@/src/identity/config/navigation';
import { API_CONFIG } from '@/src/shared/services/apiClient';
import { cn } from '@/src/shared/lib/utils';

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

export function Sidebar({ collapsed = false, onToggleCollapse, onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-[#E8EEF6] text-slate-800 select-none dark:bg-sidebar dark:text-slate-200">
      {/* Brand header — kept in obsidian-navy synced with Torana logo */}
      <div
        className={cn(
          'flex h-14 shrink-0 items-center border-b border-[#D2DCEB] bg-white px-4 text-slate-900 dark:border-[#26262F] dark:bg-[#121216] dark:text-white',
          collapsed ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5 overflow-hidden">
          <ToranaLogo size="sm" variant="framed" className="ring-[#0057FF]/35 dark:ring-[#0057FF]/45" />
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <div className="font-display truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
                Torana
              </div>
              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">Identity</div>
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

      {/* Navigation groups */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {NAVIGATION_GROUPS.map((group) => (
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
                      end={item.path === '/identity'}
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

      {/* Footer: switch workspace + environment */}
      <div className="shrink-0 space-y-2 border-t border-[#C7D3E6] p-3 dark:border-sidebar-border">
        <SidebarWorkspaceSwitcher
          currentWorkspaceId="identity"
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
