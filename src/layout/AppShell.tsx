import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/src/components/ui/sheet';
import { Sidebar } from '@/src/layout/Sidebar';
import { Topbar } from '@/src/layout/Topbar';
import { cn } from '@/src/lib/utils';

export function AppShell() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#EDF2F8] text-slate-900 dark:bg-[#091428] dark:text-white">
      {/* Desktop sidebar rail */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-[#C7D3E6] bg-[#E3EAF4] transition-[width] duration-150 lg:block dark:border-[#1E3052] dark:bg-sidebar',
          sidebarCollapsed ? 'w-16' : 'w-64'
        )}
      >
        <div className="sticky top-0 h-screen">
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          />
        </div>
      </aside>

      {/* Mobile slide-over navigation drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent aria-describedby="mobile-nav-description">
          <SheetTitle className="sr-only">Torana navigation</SheetTitle>
          <SheetDescription id="mobile-nav-description" className="sr-only">
            Navigate between IAM modules
          </SheetDescription>
          <Sidebar onNavigate={() => setMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
