import { useEffect, useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertTriangle, Loader2, RefreshCw, X } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { useRotateSigningKey } from '@/src/identity/hooks/useJwks';
import type { RotateKeyResult, SigningKeyRecord } from '@/src/identity/types/jwks';

interface RotateKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeKey: SigningKeyRecord | null;
  initiatedBy: string;
  onRotated: (result: RotateKeyResult) => void;
  onError: (message: string) => void;
}

export function RotateKeyDialog({
  open,
  onOpenChange,
  activeKey,
  initiatedBy,
  onRotated,
  onError,
}: RotateKeyDialogProps) {
  const rotateMutation = useRotateSigningKey();
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      rotateMutation.reset();
    }
  }, [open]);

  const handleConfirm = async (event: FormEvent) => {
    event.preventDefault();
    try {
      const result = await rotateMutation.mutateAsync({
        initiatedBy,
        reason: reason.trim() || undefined,
      });
      onRotated(result);
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to complete simulated key rotation.';
      onError(message);
      onOpenChange(false);
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                  Confirm signing key rotation
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                  Simulated placeholder operation — updates mock key inventory and JWKS without modifying live signing infrastructure.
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

          <form onSubmit={(e) => void handleConfirm(e)} className="mt-5 space-y-4">
            <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-[#30303B] dark:bg-[#141418]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Current active key</span>
                <span className="font-mono font-medium text-slate-900 dark:text-white">
                  {activeKey?.kid ?? 'None'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Previous key transition</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">
                  Active &rarr; Retired
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500 dark:text-slate-400">Initiated by</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{initiatedBy}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="rotate-reason"
                className="block text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Rotation note <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <Input
                id="rotate-reason"
                type="text"
                placeholder="e.g. Quarterly key rotation drill"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={rotateMutation.isPending}
                className="h-10 text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-[#282832]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={rotateMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={rotateMutation.isPending}>
                {rotateMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Rotating key...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Confirm rotation</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
