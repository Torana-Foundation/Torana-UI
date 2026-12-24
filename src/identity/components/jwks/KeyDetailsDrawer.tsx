import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { JsonSyntaxViewer } from '@/src/identity/components/jwks/JsonSyntaxViewer';
import type { SigningKeyRecord } from '@/src/identity/types/jwks';

interface KeyDetailsDrawerProps {
  signingKey: SigningKeyRecord | null;
  onClose: () => void;
}

export function KeyDetailsDrawer({ signingKey, onClose }: KeyDetailsDrawerProps) {
  return (
    <DialogPrimitive.Root open={Boolean(signingKey)} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] dark:bg-black/60" />
        <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
          {signingKey && (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-[#282832]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <DialogPrimitive.Title className="truncate font-mono text-base font-semibold text-slate-900 dark:text-white">
                      {signingKey.kid}
                    </DialogPrimitive.Title>
                    <StatusIndicator status={signingKey.status} />
                  </div>
                  <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                    {signingKey.keyType}-{signingKey.keySize} &middot; {signingKey.algorithm} &middot; Usage: {signingKey.keyUsage}
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label="Close key details"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                {/* Key Specifications & Lifecycle */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Key Specifications &amp; Lifecycle
                  </h3>
                  <dl className="mt-2 divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Key ID (kid)</dt>
                      <dd className="truncate font-mono text-slate-900 dark:text-white">
                        {signingKey.kid}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Key type</dt>
                      <dd className="font-mono text-slate-900 dark:text-white">
                        {signingKey.keyType} ({signingKey.keySize}-bit)
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Signing algorithm</dt>
                      <dd className="font-mono text-slate-900 dark:text-white">
                        {signingKey.algorithm}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Key usage</dt>
                      <dd className="font-mono text-slate-900 dark:text-white">
                        {signingKey.keyUsage} (signature)
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Lifecycle status</dt>
                      <dd>
                        <StatusIndicator status={signingKey.status} />
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Created</dt>
                      <dd className="font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {signingKey.createdAt}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Activated</dt>
                      <dd className="font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {signingKey.activatedAt ?? 'Not yet activated'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Retired</dt>
                      <dd className="font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {signingKey.retiredAt ?? '—'}
                      </dd>
                    </div>
                    {signingKey.revokedAt && (
                      <div className="flex items-center justify-between gap-3 py-2.5">
                        <dt className="text-slate-500 dark:text-slate-400">Revoked</dt>
                        <dd className="font-mono text-rose-600 tabular-nums dark:text-rose-400">
                          {signingKey.revokedAt}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Associated Metadata */}
                <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Associated Metadata
                  </h3>
                  <dl className="mt-2 divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Issuer</dt>
                      <dd className="truncate font-mono text-slate-800 dark:text-slate-200">
                        {signingKey.metadata.issuer}
                      </dd>
                    </div>
                    <div className="space-y-1 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">SHA-256 Fingerprint</dt>
                      <dd className="break-all font-mono text-[11px] text-slate-700 dark:text-slate-300">
                        {signingKey.metadata.fingerprintSha256}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Rotation policy</dt>
                      <dd className="text-slate-800 dark:text-slate-200">
                        {signingKey.metadata.rotationPolicy}
                      </dd>
                    </div>
                    <div className="space-y-1 py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Notes</dt>
                      <dd className="leading-relaxed text-slate-700 dark:text-slate-300">
                        {signingKey.metadata.notes}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Public Key Information (JWK) */}
                <div className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-[#282832]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                      <span>Public Key (JWK)</span>
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Public fields only
                    </span>
                  </div>

                  <JsonSyntaxViewer
                    data={signingKey.publicKeyJwk}
                    title={`Public JWK · ${signingKey.kid}`}
                    maxHeightClassName="max-h-64"
                  />

                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Private key components are stored exclusively in the backend key service and are never exposed to the browser.
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
