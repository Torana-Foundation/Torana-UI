import { useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { useCreateOrganization } from '@/src/hooks/useOrganizations';
import type { OrganizationTier } from '@/src/types/organization';
import { cn } from '@/src/lib/utils';

interface CreateOrganizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TIERS: OrganizationTier[] = ['Enterprise', 'Growth', 'Sandbox'];

export function CreateOrganizationDialog({ open, onOpenChange }: CreateOrganizationDialogProps) {
  const createMutation = useCreateOrganization();

  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [tier, setTier] = useState<OrganizationTier>('Enterprise');
  const [mfaEnforced, setMfaEnforced] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setDomain('');
    setTier('Enterprise');
    setMfaEnforced(true);
    setValidationError(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetForm();
      createMutation.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    const trimmedName = name.trim();
    const trimmedDomain = domain.trim().toLowerCase();

    if (!trimmedName) {
      setValidationError('Enter an organization name.');
      return;
    }

    if (!trimmedDomain || !trimmedDomain.includes('.') || trimmedDomain.includes(' ')) {
      setValidationError('Enter a valid primary domain (e.g., acmecorp.com).');
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: trimmedName,
        domain: trimmedDomain,
        tier,
        mfaEnforced,
      });
      handleOpenChange(false);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to create organization.');
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#233A66] dark:bg-[#0D1B36] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                Create organization
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                Provision a new tenant directory and primary domain.
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] dark:hover:bg-[#162C54] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4" noValidate>
            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="org-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Organization name
              </label>
              <Input
                id="org-name"
                type="text"
                placeholder="Apex Systems Inc"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={createMutation.isPending}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="org-domain" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Primary domain
              </label>
              <Input
                id="org-domain"
                type="text"
                placeholder="apexsystems.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                disabled={createMutation.isPending}
                className="h-10 font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">Plan tier</span>
              <div className="grid grid-cols-3 gap-1.5 rounded-md border border-slate-200 bg-slate-50 p-1 dark:border-[#21365D] dark:bg-[#091428]">
                {TIERS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTier(option)}
                    disabled={createMutation.isPending}
                    className={cn(
                      'rounded px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF]',
                      tier === option
                        ? 'bg-[#0057FF] text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-xs text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={mfaEnforced}
                onChange={(e) => setMfaEnforced(e.target.checked)}
                disabled={createMutation.isPending}
                className="h-4 w-4 rounded accent-[#0057FF]"
              />
              <span>Require MFA for all organization members</span>
            </label>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-[#1E3052]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleOpenChange(false)}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <span>Create organization</span>
                )}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
