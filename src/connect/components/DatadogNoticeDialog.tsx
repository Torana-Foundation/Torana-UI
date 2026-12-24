import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Activity, X } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';

interface DatadogNoticeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serviceTag: string;
}

export function DatadogNoticeDialog({ open, onOpenChange, serviceTag }: DatadogNoticeDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[#CFD9E8] bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#BFD1F6] bg-[#E6EFFD] text-[#0057FF] dark:border-[#30303B] dark:bg-[#141418] dark:text-zinc-300">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                  External Datadog Dashboard
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Placeholder integration — no live Datadog dashboard URL is configured in this environment.
                </DialogPrimitive.Description>
              </div>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>

          <div className="mt-4 space-y-2 rounded-md border border-[#CFD9E8] bg-[#EDF2F8]/60 p-3.5 text-xs dark:border-[#30303B] dark:bg-[#141418]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Service tag</span>
              <span className="font-mono font-medium text-slate-900 dark:text-white">{serviceTag}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Integration status</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">Placeholder mode</span>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Configure your organization&apos;s Datadog site and dashboard template in Platform Settings to launch the real APM dashboard.
          </p>

          <div className="mt-5 flex justify-end border-t border-[#CFD9E8] pt-4 dark:border-[#282832]">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
