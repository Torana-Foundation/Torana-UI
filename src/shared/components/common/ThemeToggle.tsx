import { Moon, Sun } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { useTheme } from '@/src/shared/context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="h-8 gap-1.5 px-2.5 text-xs text-slate-700 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-[#24242C] dark:hover:text-white"
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </Button>
  );
}
