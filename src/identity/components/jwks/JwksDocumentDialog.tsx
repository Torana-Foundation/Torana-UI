import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { JsonSyntaxViewer } from '@/src/identity/components/jwks/JsonSyntaxViewer';
import { Button } from '@/src/shared/components/ui/button';

interface JwksDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  endpointUrl: string;
  status?: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  documentData: unknown;
}

export function JwksDocumentDialog({
  open,
  onOpenChange,
  title,
  endpointUrl,
  status = 'HEALTHY',
  documentData,
}: JwksDocumentDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                  {title}
                </DialogPrimitive.Title>
                <StatusIndicator status={status} />
              </div>
              <DialogPrimitive.Description className="mt-1 truncate font-mono text-xs text-[#0057FF] dark:text-zinc-200">
                GET {endpointUrl}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close document viewer"
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300">
              <span>Simulated HTTP 200 OK &middot; Public payload only</span>
              <span className="font-mono text-[11px]">Cache-Control: public, max-age=3600</span>
            </div>

            <JsonSyntaxViewer
              data={documentData}
              title={endpointUrl}
              maxHeightClassName="max-h-[420px]"
            />
          </div>

          <div className="mt-4 flex justify-end border-t border-slate-200 pt-4 dark:border-[#282832]">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
