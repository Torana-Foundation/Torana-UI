import { useState } from 'react';
import { ArrowRight, Check, Code2, Copy, Workflow } from 'lucide-react';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import type { ConnectRoute } from '@/src/connect/types/connect';

interface CamelRouteInspectorProps {
  route: ConnectRoute;
}

export function CamelRouteInspector({ route }: CamelRouteInspectorProps) {
  const [view, setView] = useState<'flow' | 'yaml'>('flow');
  const [copied, setCopied] = useState(false);

  const handleCopyYaml = async () => {
    try {
      await navigator.clipboard.writeText(route.dslYaml);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h4 className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
              {route.name}
            </h4>
            <StatusIndicator status={route.status} />
          </div>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{route.description}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div
            role="group"
            aria-label="Route inspector view"
            className="inline-flex rounded-md border border-[#C2CFE3] bg-[#E5ECF6] p-0.5 dark:border-[#30303B] dark:bg-[#141418]"
          >
            <button
              type="button"
              onClick={() => setView('flow')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                view === 'flow'
                  ? 'bg-[#0057FF] text-white dark:bg-white dark:text-zinc-950'
                  : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Workflow className="h-3 w-3" aria-hidden="true" />
              <span>Flow</span>
            </button>
            <button
              type="button"
              onClick={() => setView('yaml')}
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                view === 'yaml'
                  ? 'bg-[#0057FF] text-white dark:bg-white dark:text-zinc-950'
                  : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Code2 className="h-3 w-3" aria-hidden="true" />
              <span>YAML DSL</span>
            </button>
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 border-y border-[#DCE4F0] py-3 text-xs sm:grid-cols-3 dark:border-[#282832]">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Source endpoint</dt>
          <dd className="mt-0.5 truncate font-mono text-slate-900 dark:text-white">
            {route.sourceEndpoint}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Destination endpoint</dt>
          <dd className="mt-0.5 truncate font-mono text-slate-900 dark:text-white">
            {route.destinationEndpoint}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Throughput / Errors (24h)</dt>
          <dd className="mt-0.5 font-mono text-slate-900 tabular-nums dark:text-white">
            {route.messagesProcessed.toLocaleString()} msgs · {route.errorCount.toLocaleString()} err · {route.avgLatencyMs} ms
          </dd>
        </div>
      </dl>

      {view === 'flow' ? (
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max items-center gap-2.5">
            {route.steps.map((step, index) => (
              <div key={step.id} className="flex items-center gap-2.5">
                <div className="w-48 rounded-md border border-[#CFD9E8] bg-white px-3 py-2.5 dark:border-[#30303B] dark:bg-[#141418]">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{step.kind}</span>
                    <span className="font-mono text-[#0057FF] dark:text-zinc-300">
                      {step.component}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-slate-900 dark:text-white">
                    {step.label}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] text-slate-600 dark:text-slate-300">
                    {step.detail}
                  </div>
                </div>
                {index < route.steps.length - 1 && (
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
            Placeholder Integration Designer — route graph is read-only until connected to the Apache Camel designer backend.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-[#CFD9E8] bg-[#0B1222] dark:border-[#30303B] dark:bg-[#141418]">
          <div className="flex items-center justify-between border-b border-[#1E2E4F] px-3 py-2 text-[11px] text-slate-300 dark:border-[#282832]">
            <span className="font-mono">routes/{route.name}.camel.yaml</span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => void handleCopyYaml()}
              className="h-6 px-2 text-[11px] text-slate-200 hover:bg-[#13203B] hover:text-white dark:hover:bg-[#24242C]"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy YAML'}</span>
            </Button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
            {route.dslYaml}
          </pre>
        </div>
      )}
    </div>
  );
}
