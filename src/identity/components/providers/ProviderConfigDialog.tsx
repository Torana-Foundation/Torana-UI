import { useEffect, useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertCircle, Loader2, Lock, X } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { useSaveProvider } from '@/src/identity/hooks/useProviders';
import { cn } from '@/src/shared/lib/utils';
import type { IdentityProviderConfig, ProviderManagementMode } from '@/src/identity/types/iam';
import type { Organization } from '@/src/identity/types/organization';

interface ProviderConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingProvider: IdentityProviderConfig | null;
  organizations: Organization[];
  defaultOrganizationId?: string;
}

const DEFAULT_CALLBACK_BASE = 'https://auth.torana.io/oauth2/callback/github';

export function ProviderConfigDialog({
  open,
  onOpenChange,
  editingProvider,
  organizations,
  defaultOrganizationId,
}: ProviderConfigDialogProps) {
  const saveProviderMutation = useSaveProvider();
  const isEditing = Boolean(editingProvider);

  const [organizationId, setOrganizationId] = useState('');
  const [managementMode, setManagementMode] = useState<ProviderManagementMode>('CUSTOMER_MANAGED');
  const [displayName, setDisplayName] = useState('');
  const [clientId, setClientId] = useState('');
  // Write-only secret input: ALWAYS initialized empty; never populated from stored secrets.
  const [clientSecret, setClientSecret] = useState('');
  const [callbackUrl, setCallbackUrl] = useState('');
  const [scopesText, setScopesText] = useState('read:user, user:email');
  const [enabled, setEnabled] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (editingProvider) {
        setOrganizationId(editingProvider.organizationId);
        setManagementMode(editingProvider.managementMode);
        setDisplayName(editingProvider.displayName);
        setClientId(editingProvider.clientId);
        setClientSecret(''); // Never display stored client secret again
        setCallbackUrl(editingProvider.callbackUrl);
        setScopesText(editingProvider.scopes.join(', '));
        setEnabled(editingProvider.enabled);
      } else {
        const initialOrg =
          organizations.find((o) => o.id === defaultOrganizationId) ?? organizations[0];
        setOrganizationId(initialOrg?.id ?? '');
        setManagementMode('CUSTOMER_MANAGED');
        setDisplayName(initialOrg ? `${initialOrg.name} GitHub OAuth` : 'GitHub OAuth');
        setClientId('');
        setClientSecret('');
        setCallbackUrl(
          initialOrg ? `${DEFAULT_CALLBACK_BASE}?org=${initialOrg.slug}` : DEFAULT_CALLBACK_BASE
        );
        setScopesText('read:user, user:email');
        setEnabled(true);
      }
      setValidationError(null);
      saveProviderMutation.reset();
    }
  }, [open, editingProvider, organizations, defaultOrganizationId]);

  const handleOrgChange = (nextOrgId: string) => {
    setOrganizationId(nextOrgId);
    if (!isEditing) {
      const org = organizations.find((o) => o.id === nextOrgId);
      if (org) {
        setDisplayName(`${org.name} GitHub OAuth`);
        setCallbackUrl(`${DEFAULT_CALLBACK_BASE}?org=${org.slug}`);
      }
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!organizationId) {
      setValidationError('Select an organization.');
      return;
    }

    if (!displayName.trim()) {
      setValidationError('Enter a provider display name.');
      return;
    }

    if (!callbackUrl.trim() || !/^https?:\/\/.+/.test(callbackUrl.trim())) {
      setValidationError('Enter a valid http(s) callback URL.');
      return;
    }

    if (managementMode === 'CUSTOMER_MANAGED') {
      if (!clientId.trim()) {
        setValidationError('Enter your GitHub OAuth Client ID.');
        return;
      }
      const hasExistingSecret = Boolean(editingProvider?.hasClientSecret);
      if (!hasExistingSecret && !clientSecret.trim()) {
        setValidationError('Enter your GitHub OAuth Client Secret.');
        return;
      }
    }

    const scopes = scopesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await saveProviderMutation.mutateAsync({
        id: editingProvider?.id,
        organizationId,
        providerType: 'GITHUB',
        displayName: displayName.trim(),
        managementMode,
        clientId: clientId.trim(),
        clientSecret: clientSecret.trim() ? clientSecret.trim() : undefined,
        callbackUrl: callbackUrl.trim(),
        scopes: scopes.length > 0 ? scopes : ['read:user', 'user:email'],
        enabled,
      });
      // Immediately clear secret from local component memory
      setClientSecret('');
      onOpenChange(false);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to save provider settings.');
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                {isEditing ? 'Edit GitHub OAuth configuration' : 'Configure GitHub OAuth'}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                Configure organization-scoped GitHub authentication. Saved client secrets are write-only and never displayed again.
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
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
              <label htmlFor="idp-org" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Organization
              </label>
              <select
                id="idp-org"
                value={organizationId}
                onChange={(e) => handleOrgChange(e.target.value)}
                disabled={saveProviderMutation.isPending || isEditing}
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none disabled:opacity-60 dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
              >
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name} ({org.domain})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Provider management mode
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(
                  [
                    {
                      mode: 'MANAGED',
                      title: 'Torana Managed',
                      desc: 'Use Torana-operated GitHub OAuth credentials.',
                    },
                    {
                      mode: 'CUSTOMER_MANAGED',
                      title: 'Customer Managed',
                      desc: 'Bring your own GitHub OAuth App Client ID & Secret.',
                    },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.mode}
                    type="button"
                    disabled={saveProviderMutation.isPending}
                    onClick={() => setManagementMode(option.mode)}
                    className={cn(
                      'rounded-md border p-3 text-left transition-colors',
                      managementMode === option.mode
                        ? 'border-[#0057FF] bg-blue-50/70 dark:border-zinc-400 dark:bg-[#202027]'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-[#30303B] dark:bg-[#141418] dark:hover:border-[#424250]'
                    )}
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-white">
                      {option.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {option.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="idp-display-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Display name
              </label>
              <Input
                id="idp-display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={saveProviderMutation.isPending}
                className="h-10"
              />
            </div>

            {managementMode === 'CUSTOMER_MANAGED' ? (
              <>
                <div className="space-y-1.5">
                  <label htmlFor="idp-client-id" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    GitHub Client ID
                  </label>
                  <Input
                    id="idp-client-id"
                    type="text"
                    placeholder="Ov23li..."
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    disabled={saveProviderMutation.isPending}
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="idp-client-secret"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      GitHub Client Secret
                    </label>
                    {editingProvider?.hasClientSecret && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Stored (write-only)
                      </span>
                    )}
                  </div>
                  <Input
                    id="idp-client-secret"
                    type="password"
                    autoComplete="new-password"
                    placeholder={
                      editingProvider?.hasClientSecret
                        ? 'Leave blank to keep existing secret, or enter new secret to rotate'
                        : 'Enter GitHub OAuth client secret'
                    }
                    value={clientSecret}
                    onChange={(e) => setClientSecret(e.target.value)}
                    disabled={saveProviderMutation.isPending}
                    className="h-10 font-mono text-xs"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    For security, client secrets are encrypted at rest and never returned or displayed after saving.
                  </p>
                </div>
              </>
            ) : (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300">
                Torana supplies and rotates the shared GitHub OAuth Client ID and Client Secret for this organization.
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="idp-callback" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Authorized Callback URL
              </label>
              <Input
                id="idp-callback"
                type="url"
                placeholder="https://auth.torana.io/oauth2/callback/github"
                value={callbackUrl}
                onChange={(e) => setCallbackUrl(e.target.value)}
                disabled={saveProviderMutation.isPending}
                className="h-10 font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="idp-scopes" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                OAuth Scopes (comma-separated)
              </label>
              <Input
                id="idp-scopes"
                type="text"
                value={scopesText}
                onChange={(e) => setScopesText(e.target.value)}
                disabled={saveProviderMutation.isPending}
                className="h-10 font-mono text-xs"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-[#30303B] dark:bg-[#141418]">
              <div>
                <span className="block text-xs font-medium text-slate-900 dark:text-white">
                  Enable GitHub OAuth
                </span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  Allow users in this organization to sign in via GitHub.
                </span>
              </div>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                disabled={saveProviderMutation.isPending}
                className="h-4 w-4 rounded accent-[#0057FF] dark:accent-zinc-200"
              />
            </label>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-[#282832]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={saveProviderMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saveProviderMutation.isPending}>
                {saveProviderMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Save configuration</span>
                )}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
