import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/shared/lib/utils';

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] focus-visible:ring-offset-1 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-zinc-400 dark:focus-visible:ring-offset-[#0F0F12]',
  {
    variants: {
      variant: {
        default:
          'bg-[#0057FF] text-white shadow-[0_1px_2px_rgba(0,87,255,0.22),0_4px_12px_-4px_rgba(0,87,255,0.42)] hover:bg-[#004AE0] hover:shadow-[0_2px_4px_rgba(0,87,255,0.26),0_8px_18px_-6px_rgba(0,87,255,0.5)] dark:bg-white dark:text-zinc-950 dark:shadow-none dark:hover:bg-zinc-200 dark:hover:shadow-none',
        outline:
          'border border-[#C9D5E8] bg-white text-slate-800 shadow-[0_1px_2px_rgba(7,11,20,0.04)] hover:border-[#AEC0DB] hover:bg-[#F3F7FC] hover:text-slate-950 dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-100 dark:shadow-none dark:hover:border-[#424250] dark:hover:bg-[#24242C] dark:hover:text-white',
        ghost:
          'text-slate-700 hover:bg-[#E4ECF7] hover:text-slate-950 dark:text-slate-300 dark:hover:bg-[#24242C] dark:hover:text-white',
        secondary:
          'bg-[#E4ECF7] text-slate-900 hover:bg-[#D7E2F2] dark:bg-[#202027] dark:text-white dark:hover:bg-[#24242C]',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = 'Button';
