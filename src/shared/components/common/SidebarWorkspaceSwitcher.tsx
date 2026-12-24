import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, ChevronUp, LayoutGrid } from 'lucide-react';
import { TORANA_WORKSPACES, type ToranaWorkspaceId } from '@/src/shared/config/workspaces';
import { cn } from '@/src/shared/lib/utils';

interface SidebarWorkspaceSwitcherProps {
  currentWorkspaceId: ToranaWorkspaceId;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarWorkspaceSwitcher({
  currentWorkspaceId,
  collapsed = false,
  onNavigate,
}: SidebarWorkspaceSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      {open && !collapsed && (
        <ul
          role="menu"
          aria-label="Torana services"
          className="mb-1.5 space-y-0.5 rounded-lg border border-[#C7D3E6] bg-white/80 p-1.5 dark:border-[#30303B] dark:bg-[#16161B]"
        >
          {TORANA_WORKSPACES.map((workspace) => {
            const Icon = workspace.icon;
            const isCurrent = workspace.id === currentWorkspaceId;
            return (
              <li key={workspace.id} role="none">
                <Link
                  to={workspace.to}
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:focus-visible:ring-zinc-400',
                    isCurrent
                      ? 'bg-[#E6EFFD] text-[#0057FF] dark:bg-[#272730] dark:text-white'
                      : 'text-slate-700 hover:bg-[#E4ECF7] hover:text-slate-950 dark:text-zinc-400 dark:hover:bg-[#22222A] dark:hover:text-white'
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{workspace.name}</span>
                  </span>
                  {isCurrent && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {open && collapsed && (
        <ul
          role="menu"
          aria-label="Torana services"
          className="absolute bottom-0 left-full z-50 ml-2 w-52 space-y-0.5 rounded-lg border border-[#C7D3E6] bg-white p-1.5 shadow-xl dark:border-[#30303B] dark:bg-[#18181D]"
        >
          <li className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-zinc-500">
            All workspaces
          </li>
          {TORANA_WORKSPACES.map((workspace) => {
            const Icon = workspace.icon;
            const isCurrent = workspace.id === currentWorkspaceId;
            return (
              <li key={workspace.id} role="none">
                <Link
                  to={workspace.to}
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                  }}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:focus-visible:ring-zinc-400',
                    isCurrent
                      ? 'bg-[#E6EFFD] text-[#0057FF] dark:bg-[#272730] dark:text-white'
                      : 'text-slate-700 hover:bg-[#E4ECF7] hover:text-slate-950 dark:text-zinc-400 dark:hover:bg-[#22222A] dark:hover:text-white'
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{workspace.name}</span>
                  </span>
                  {isCurrent && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        title={collapsed ? 'All workspaces' : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex w-full items-center rounded-md px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-[#D5E0F0] hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:text-slate-300 dark:hover:bg-sidebar-hover dark:hover:text-white dark:focus-visible:ring-zinc-400',
          collapsed ? 'justify-center px-2' : 'justify-between gap-2',
          open && 'bg-[#D5E0F0]/70 text-slate-950 dark:bg-sidebar-hover dark:text-white'
        )}
      >
        <span className="flex items-center gap-2.5 overflow-hidden">
          <LayoutGrid className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          {!collapsed && <span className="truncate">All workspaces</span>}
        </span>
        {!collapsed &&
          (open ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-zinc-400" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-3.5 w-3.5 shrink-0 text-slate-500 dark:text-zinc-400" aria-hidden="true" />
          ))}
      </button>
    </div>
  );
}
