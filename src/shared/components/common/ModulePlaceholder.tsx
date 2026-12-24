import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/src/shared/components/ui/card';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { Button } from '@/src/shared/components/ui/button';

interface ModulePlaceholderProps {
  title: string;
  description: string;
  endpointHint: string;
  capabilities: string[];
  icon: LucideIcon;
}

export function ModulePlaceholder({
  title,
  description,
  endpointHint,
  capabilities,
  icon: Icon,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/identity">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#BFD1F6] bg-[#E6EFFD] text-[#0057FF] dark:border-[#30303B] dark:bg-[#141418] dark:text-zinc-300">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Module route ready for Spring Boot integration
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                  Navigation, layout shell, and API client conventions are configured. When implemented, this module
                  connects to{' '}
                  <code className="font-mono text-xs font-medium text-[#0057FF] dark:text-zinc-200">
                    {endpointHint}
                  </code>{' '}
                  via a dedicated service adapter and TanStack Query hook.
                </p>
              </div>

              <div className="border-t border-[#CFD9E8] pt-4 dark:border-[#282832]">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Planned capabilities
                </p>
                <ul className="mt-2 grid grid-cols-1 gap-2 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-200">
                  {capabilities.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0057FF]/70 dark:bg-zinc-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
