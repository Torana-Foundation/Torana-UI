import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';

interface StatCardProps {
  label: string;
  value: string;
  delta: string;
  deltaTone?: 'positive' | 'neutral' | 'warning';
  subtext: string;
  icon: LucideIcon;
}

const TONE_CLASSES: Record<NonNullable<StatCardProps['deltaTone']>, string> = {
  positive: 'text-emerald-600 dark:text-emerald-400',
  neutral: 'text-slate-600 dark:text-slate-300',
  warning: 'text-amber-600 dark:text-amber-400',
};

export function StatCard({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  subtext,
  icon: Icon,
}: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-slate-600 dark:text-slate-300">
            {label}
          </span>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#C6D5F5] bg-[#E8F0FE] text-[#0057FF] dark:border-[#21365D] dark:bg-[#0B172E] dark:text-blue-400">
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3 font-display text-[28px] leading-none font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {value}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          <span className={cn('font-medium', TONE_CLASSES[deltaTone])}>{delta}</span>
          <span className="text-slate-300 dark:text-[#2B436E]" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-500 dark:text-slate-400">{subtext}</span>
        </div>
      </CardContent>
    </Card>
  );
}
