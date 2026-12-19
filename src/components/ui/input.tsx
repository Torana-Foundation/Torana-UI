import * as React from 'react';
import { cn } from '@/src/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-9 w-full rounded-md border border-[#C2CFE3] bg-white px-3 py-1 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] focus-visible:ring-offset-1 focus-visible:ring-offset-[#EDF2F8] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#21365D] dark:bg-[#091428] dark:text-white dark:placeholder:text-slate-400 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-[#091428]',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';
