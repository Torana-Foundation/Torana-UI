import { AlertTriangle, Ban, CheckCircle2, PauseCircle, Wrench, XCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type StatusValue =
  | 'HEALTHY'
  | 'DEGRADED'
  | 'DOWN'
  | 'ACTIVE'
  | 'INACTIVE'
  | 'SUSPENDED'
  | 'SUCCESS'
  | 'DENIED'
  | 'FAILURE'
  | 'CONFIGURED'
  | 'NEEDS_SETUP'
  | 'DISABLED'
  | 'ERROR'
  | 'PENDING'
  | 'RETIRED'
  | 'REVOKED';

const STATUS_MAP: Record<
  StatusValue,
  { label: string; colorClass: string; Icon: typeof CheckCircle2 }
> = {
  HEALTHY: { label: 'Healthy', colorClass: 'text-emerald-600 dark:text-emerald-400', Icon: CheckCircle2 },
  DEGRADED: { label: 'Degraded', colorClass: 'text-amber-600 dark:text-amber-400', Icon: AlertTriangle },
  DOWN: { label: 'Down', colorClass: 'text-rose-600 dark:text-rose-400', Icon: XCircle },
  ACTIVE: { label: 'Active', colorClass: 'text-emerald-600 dark:text-emerald-400', Icon: CheckCircle2 },
  INACTIVE: { label: 'Inactive', colorClass: 'text-slate-500 dark:text-slate-400', Icon: PauseCircle },
  SUSPENDED: { label: 'Suspended', colorClass: 'text-rose-600 dark:text-rose-400', Icon: Ban },
  SUCCESS: { label: 'Success', colorClass: 'text-emerald-600 dark:text-emerald-400', Icon: CheckCircle2 },
  DENIED: { label: 'Denied', colorClass: 'text-amber-600 dark:text-amber-400', Icon: AlertTriangle },
  FAILURE: { label: 'Failure', colorClass: 'text-rose-600 dark:text-rose-400', Icon: XCircle },
  CONFIGURED: { label: 'Configured', colorClass: 'text-emerald-600 dark:text-emerald-400', Icon: CheckCircle2 },
  NEEDS_SETUP: { label: 'Needs setup', colorClass: 'text-amber-600 dark:text-amber-400', Icon: Wrench },
  DISABLED: { label: 'Disabled', colorClass: 'text-slate-500 dark:text-slate-400', Icon: PauseCircle },
  ERROR: { label: 'Error', colorClass: 'text-rose-600 dark:text-rose-400', Icon: XCircle },
  PENDING: { label: 'Pending', colorClass: 'text-amber-600 dark:text-amber-400', Icon: Wrench },
  RETIRED: { label: 'Retired', colorClass: 'text-slate-500 dark:text-slate-400', Icon: PauseCircle },
  REVOKED: { label: 'Revoked', colorClass: 'text-rose-600 dark:text-rose-400', Icon: Ban },
};

export function StatusIndicator({ status, className }: { status: StatusValue; className?: string }) {
  const { label, colorClass, Icon } = STATUS_MAP[status];

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 text-xs font-medium whitespace-nowrap',
        colorClass,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
