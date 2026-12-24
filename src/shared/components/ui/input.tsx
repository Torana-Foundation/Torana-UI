import * as React from 'react';
import { cn } from '@/src/shared/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-9 w-full rounded-lg border border-[#C9D5E8] bg-white px-3 py-1 text-sm text-slate-900 shadow-[0_1px_1px_rgba(7,11,20,0.03)] transition-[border-color,box-shadow,background-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] placeholder:text-slate-400 hover:border-[#AEC0DB] focus-visible:border-[#0057FF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0057FF]/12 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#30303B] dark:bg-[#141418] dark:text-white dark:shadow-none dark:placeholder:text-zinc-500 dark:hover:border-[#424250] dark:focus-visible:border-zinc-400 dark:focus-visible:ring-zinc-400/20',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
