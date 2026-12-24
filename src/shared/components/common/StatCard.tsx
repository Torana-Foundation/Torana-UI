import type { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/src/shared/components/ui/card';
import { cn } from '@/src/shared/lib/utils';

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
    <Card className="torana-card-interactive group hover:-translate-y-0.5 hover:border-[#BFD1F6] dark:hover:border-[#424250]">
      <CardContent className="p-5 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="truncate text-[13px] font-medium text-slate-600 dark:text-slate-300">
            {label}
          </span>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#C8D8F6] bg-[#ECF3FF] text-[#0057FF] transition-colors duration-200 group-hover:border-[#0057FF]/40 group-hover:bg-[#DCE9FE] dark:border-[#30303B] dark:bg-[#141418] dark:text-zinc-300 dark:group-hover:border-zinc-500">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-3.5 font-display text-[clamp(1.55rem,1.9vw,1.9rem)] leading-none font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
          {value}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          <span className={cn('font-medium', TONE_CLASSES[deltaTone])}>{delta}</span>
          <span className="text-slate-300 dark:text-[#2E2E38]" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-500 dark:text-slate-400">{subtext}</span>
        </div>
      </CardContent>
    </Card>
  );
}
