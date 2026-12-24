import { useEffect, useMemo, useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertCircle, Check, Loader2, Plus, X } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { parseScopeList, STANDARD_OAUTH_SCOPES } from '@/src/identity/components/apps/scopeCatalog';
import { useAddOAuthAppScopes } from '@/src/identity/hooks/useOAuthApps';
import { cn } from '@/src/shared/lib/utils';
import type { OAuthAppRegistration } from '@/src/identity/types/iam';

interface AddAppScopesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: OAuthAppRegistration | null;
}

export function AddAppScopesDialog({ open, onOpenChange, app }: AddAppScopesDialogProps) {
  const addScopesMutation = useAddOAuthAppScopes();

  const [selectedNewScopes, setSelectedNewScopes] = useState<string[]>([]);
  const [customScopeInput, setCustomScopeInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedNewScopes([]);
      setCustomScopeInput('');
      setValidationError(null);
      addScopesMutation.reset();
    }
  }, [open, app?.id]);

  const existingScopeSet = useMemo(() => new Set(app?.scopes ?? []), [app]);

  const availableStandardScopes = useMemo(
    () => STANDARD_OAUTH_SCOPES.filter((item) => !existingScopeSet.has(item.scope)),
    [existingScopeSet]
  );

  const toggleScope = (scope: string) => {
    setValidationError(null);
    setSelectedNewScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const handleAddCustomScopes = () => {
    const parsed = parseScopeList(customScopeInput);
    if (parsed.length === 0) return;

    const alreadyExisting = parsed.filter((s) => existingScopeSet.has(s));
    const novel = parsed.filter((s) => !existingScopeSet.has(s));

    if (novel.length === 0 && alreadyExisting.length > 0) {
      setValidationError(
        `${alreadyExisting.join(', ')} ${alreadyExisting.length === 1 ? 'is' : 'are'} already assigned to this app.`
      );
      return;
    }

    setValidationError(null);
    setSelectedNewScopes((prev) => Array.from(new Set([...prev, ...novel])));
    setCustomScopeInput('');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!app) return;

    setValidationError(null);
    const inlineCustom = parseScopeList(customScopeInput).filter((s) => !existingScopeSet.has(s));
    const scopesToAdd = Array.from(new Set([...selectedNewScopes, ...inlineCustom]));

    if (scopesToAdd.length === 0) {
      setValidationError('Select or enter at least one new scope to add.');
      return;
    }

    try {
      await addScopesMutation.mutateAsync({
        appId: app.id,
        scopes: scopesToAdd,
      });
      onOpenChange(false);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to add scopes to app.');
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                Add OAuth Scopes
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                {app ? (
                  <>
                    Grant additional OAuth scopes to{' '}
                    <span className="font-medium text-slate-800 dark:text-white">{app.name}</span>.
                  </>
                ) : (
                  'Add scopes to the selected OAuth application.'
                )}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>

          {app && (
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

              {/* Current Scopes Summary */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    Current scopes ({app.scopes.length})
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {app.clientId}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-[#282832] dark:bg-[#141418]">
                  {app.scopes.map((scope) => (
                    <span
                      key={scope}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-200"
                    >
                      <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      {scope}
                    </span>
                  ))}
                </div>
              </div>

              {/* Select Additional Standard Scopes */}
              {availableStandardScopes.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Available directory &amp; OIDC scopes
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {availableStandardScopes.map((item) => {
                      const checked = selectedNewScopes.includes(item.scope);
                      return (
                        <label
                          key={item.scope}
                          className={cn(
                            'flex cursor-pointer items-start gap-2 rounded-md border p-2.5 transition-colors',
                            checked
                              ? 'border-[#0057FF]/60 bg-blue-50/70 dark:border-zinc-500 dark:bg-[#202027]'
                              : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-[#282832] dark:bg-[#141418] dark:hover:border-[#424250]'
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={addScopesMutation.isPending}
                            onChange={() => toggleScope(item.scope)}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded accent-[#0057FF] dark:accent-zinc-200"
                          />
                          <div className="min-w-0">
                            <span className="block font-mono text-xs font-medium text-slate-900 dark:text-white">
                              {item.scope}
                            </span>
                            <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                              {item.label}
                            </span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Custom Scope Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="add-custom-scope"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Custom scopes (comma or space separated)
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    id="add-custom-scope"
                    type="text"
                    placeholder="e.g. billing:read, reports:export"
                    value={customScopeInput}
                    disabled={addScopesMutation.isPending}
                    onChange={(e) => setCustomScopeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomScopes();
                      }
                    }}
                    className="h-9 font-mono text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={addScopesMutation.isPending || !customScopeInput.trim()}
                    onClick={handleAddCustomScopes}
                    className="shrink-0 whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Stage</span>
                  </Button>
                </div>
              </div>

              {/* Staged Scopes Preview */}
              {selectedNewScopes.length > 0 && (
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Scopes to be added ({selectedNewScopes.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNewScopes.map((scope) => (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => toggleScope(scope)}
                        title={`Remove ${scope}`}
                        className="inline-flex items-center gap-1 rounded border border-[#0057FF]/40 bg-blue-50 px-2 py-0.5 font-mono text-[11px] text-[#0057FF] transition-colors hover:bg-blue-100 dark:border-zinc-600 dark:bg-[#202027] dark:text-zinc-200 dark:hover:bg-[#24242C]"
                      >
                        <span>{scope}</span>
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-[#282832]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                  disabled={addScopesMutation.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={addScopesMutation.isPending}>
                  {addScopesMutation.isPending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Adding scopes...</span>
                    </>
                  ) : (
                    <span>Add scopes</span>
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
