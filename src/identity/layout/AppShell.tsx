import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/src/shared/components/ui/sheet';
import { Sidebar } from '@/src/identity/layout/Sidebar';
import { Topbar } from '@/src/identity/layout/Topbar';
import { cn } from '@/src/shared/lib/utils';

export function AppShell() {
  const { pathname } = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="torana-canvas flex min-h-screen text-slate-900 dark:text-slate-100">
      {/* Desktop sidebar rail */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-[#CFD9E8] bg-[#E8EEF6]/90 backdrop-blur-sm transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:block dark:border-[#282832] dark:bg-sidebar/95',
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

      {/* Fluid workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main className="w-full flex-1 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
          <div key={pathname} className="animate-page-enter w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
