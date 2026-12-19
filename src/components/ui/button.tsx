import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/src/lib/utils';

const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] focus-visible:ring-offset-1 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-[#091428]',
  {
    variants: {
      variant: {
        default: 'bg-[#0057FF] text-white hover:bg-[#0046D5]',
        outline:
          'border border-[#C2CFE3] bg-white text-slate-800 hover:bg-[#E7EEF8] hover:text-slate-950 dark:border-[#21365D] dark:bg-[#0F1D38] dark:text-slate-100 dark:hover:bg-[#16294D] dark:hover:text-white',
        ghost:
          'text-slate-700 hover:bg-[#E2E9F4] hover:text-slate-950 dark:text-slate-300 dark:hover:bg-[#152647] dark:hover:text-white',
        secondary:
          'bg-[#E2E9F4] text-slate-900 hover:bg-[#D4DFEF] dark:bg-[#16294D] dark:text-white dark:hover:bg-[#1E3561]',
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
