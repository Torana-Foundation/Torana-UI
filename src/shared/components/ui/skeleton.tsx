import * as React from 'react';
import { cn } from '@/src/shared/lib/utils';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('torana-skeleton rounded-lg', className)} {...props} />;
}
