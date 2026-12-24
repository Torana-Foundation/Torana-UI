import { useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Check, Copy, KeyRound, ShieldCheck, Users, X } from 'lucide-react';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import { formatExpiryDuration, formatOrganizationToYaml } from '@/src/identity/lib/organizationYaml';
import { cn } from '@/src/shared/lib/utils';
import type { Organization } from '@/src/identity/types/organization';

interface OrganizationDetailsDrawerProps {
  organization: Organization | null;
  onClose: () => void;
}

export function OrganizationDetailsDrawer({
  organization,
  onClose,
}: OrganizationDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<'config' | 'yaml'>('config');
  const [copiedYaml, setCopiedYaml] = useState(false);

  const yamlText = organization ? formatOrganizationToYaml(organization) : '';

  const handleCopyYaml = () => {
    if (!yamlText) return;
    void navigator.clipboard.writeText(yamlText);
    setCopiedYaml(true);
    window.setTimeout(() => setCopiedYaml(false), 1800);
  };

  return (
    <DialogPrimitive.Root
      open={Boolean(organization)}
      onOpenChange={(open) => {
        if (!open) {
          setActiveTab('config');
          onClose();
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] dark:bg-black/60" />
        <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
          {organization && (
            <>
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-[#282832]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <DialogPrimitive.Title className="truncate font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {organization.name}
                    </DialogPrimitive.Title>
                    <StatusIndicator status={organization.status} />
                  </div>
                  <DialogPrimitive.Description className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-300">
                    <span className="font-mono">orgID: {organization.orgID}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="font-mono">{organization.domain}</span>
                    <span aria-hidden="true">&middot;</span>
                    <span className="tabular-nums">Created {organization.createdAt}</span>
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label="Close organization details"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>

              {/* View Switch */}
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-2.5 dark:border-[#282832]">
                <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1 dark:bg-[#141418]">
                  <button
                    type="button"
                    onClick={() => setActiveTab('config')}
                    className={cn(
                      'rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                      activeTab === 'config'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-[#202027] dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    )}
                  >
                    Configuration
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('yaml')}
                    className={cn(
                      'rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap',
                      activeTab === 'yaml'
                        ? 'bg-white text-slate-900 shadow-sm dark:bg-[#202027] dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    )}
                  >
                    YAML Export
                  </button>
                </div>

                {activeTab === 'yaml' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyYaml}
                    className="h-8 px-2.5 text-xs"
                  >
                    {copiedYaml ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy YAML</span>
                      </>
                    )}
                  </Button>
                )}
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                {activeTab === 'yaml' ? (
                  <pre className="overflow-auto rounded-md border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 dark:border-[#282832] dark:bg-[#141418]">
                    {yamlText}
                  </pre>
                ) : (
                  <div className="space-y-6">
                    {/* Description */}
                    <div>
                      <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Description
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200">
                        {organization.description || 'No description provided.'}
                      </p>
                    </div>

                    {/* TokenConfiguration */}
                    <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                      <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        TokenConfiguration
                      </h3>
                      <dl className="mt-2 divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Token Type</dt>
                          <dd className="font-mono font-medium text-slate-900 dark:text-white">
                            {organization.tokenType.type}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Signing Algorithm</dt>
                          <dd className="font-mono font-medium text-slate-900 dark:text-white">
                            {organization.tokenType.algorithm}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Expiry</dt>
                          <dd className="font-mono text-slate-800 tabular-nums dark:text-slate-200">
                            {formatExpiryDuration(organization.tokenType.expiry)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* AuthenticationConfig */}
                    <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                      <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <KeyRound className="h-3.5 w-3.5 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                        <span>AuthenticationConfig</span>
                      </h3>
                      <dl className="mt-2 divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Type</dt>
                          <dd className="font-mono font-medium text-slate-900 dark:text-white">
                            {organization.authentication.type}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Enabled</dt>
                          <dd>
                            <StatusIndicator
                              status={organization.authentication.enabled ? 'ACTIVE' : 'DISABLED'}
                            />
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* AuthorizationConfig */}
                    <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                      <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                        <span>AuthorizationConfig</span>
                      </h3>
                      <dl className="mt-2 divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Mode</dt>
                          <dd className="font-mono font-medium text-slate-900 dark:text-white">
                            {organization.authorization.mode}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-slate-500 dark:text-slate-400">Response Type</dt>
                          <dd className="font-mono font-medium text-slate-900 dark:text-white">
                            {organization.authorization.responseType}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between py-2">
                          <dt className="text-slate-500 dark:text-slate-400">AuthZ Providers</dt>
                          <dd className="font-mono text-slate-900 dark:text-white">
                            {organization.authorization.authZProviders
                              .map((p) => p.type)
                              .join(', ')}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Available Roles & Permissions */}
                    <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                      <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Available Roles &amp; Permissions ({organization.roles.length})
                      </h3>
                      {organization.roles.length === 0 ? (
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          No roles configured.
                        </p>
                      ) : (
                        <div className="mt-2.5 space-y-2.5">
                          {organization.roles.map((role) => (
                            <div
                              key={role.name}
                              className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-[#30303B] dark:bg-[#141418]"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                                  {role.name}
                                </span>
                                <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                                  {role.permissions.length} permissions
                                </span>
                              </div>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {role.permissions.map((perm) => (
                                  <span
                                    key={perm.name}
                                    className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-[#0057FF] dark:border-[#30303B] dark:bg-[#18181D] dark:text-zinc-200"
                                  >
                                    {perm.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Principals */}
                    <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                      <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        <Users className="h-3.5 w-3.5 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                        <span>Principals ({organization.principals.length})</span>
                      </h3>
                      {organization.principals.length === 0 ? (
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          No principals provisioned.
                        </p>
                      ) : (
                        <ul className="mt-2.5 divide-y divide-slate-200 rounded-md border border-slate-200 bg-slate-50 dark:divide-[#282832] dark:border-[#30303B] dark:bg-[#141418]">
                          {organization.principals.map((principal) => (
                            <li
                              key={`${principal.subject}-${principal.email}`}
                              className="flex flex-col justify-between gap-2 px-3 py-2.5 sm:flex-row sm:items-center"
                            >
                              <div className="min-w-0">
                                <div className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                                  {principal.username}{' '}
                                  <span className="font-normal text-slate-500 dark:text-slate-400">
                                    (sub: {principal.subject})
                                  </span>
                                </div>
                                <div className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                  {principal.email}
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {principal.roles.map((r) => (
                                  <span
                                    key={r.name}
                                    className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-200"
                                  >
                                    {r.name}
                                  </span>
                                ))}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
