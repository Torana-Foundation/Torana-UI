import * as React from 'react';
import { cn } from '@/src/lib/utils';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-[#D7E0EE] dark:bg-[#192D52]/80', className)}
      {...props}
    />
  );
}
