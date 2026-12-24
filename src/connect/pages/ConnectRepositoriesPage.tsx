import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { GitBranch, Plus, RefreshCw, X } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/shared/components/ui/table';
import { useAuth } from '@/src/auth/context/AuthContext';
import {
  useAddConnectRepository,
  useConnectApplications,
  useConnectRepositories,
  useSyncConnectRepository,
} from '@/src/connect/hooks/useConnect';
import type { ConnectRepository } from '@/src/connect/types/connect';

export function ConnectRepositoriesPage() {
  const { operator } = useAuth();
  const { data: repos = [] } = useConnectRepositories();
  const { data: apps = [] } = useConnectApplications();
  const syncMutation = useSyncConnectRepository();
  const addMutation = useAddConnectRepository();

  const [dialogMode, setDialogMode] = useState<'connect' | 'create' | null>(null);
  const [viewingRepo, setViewingRepo] = useState<ConnectRepository | null>(null);
  const [repoName, setRepoName] = useState('');
  const [org, setOrg] = useState('torana-integrations');
  const [branch, setBranch] = useState('main');
  const [visibility, setVisibility] = useState<'Private' | 'Internal' | 'Public'>('Private');
  const [linkedAppId, setLinkedAppId] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!repoName.trim()) return;
    await addMutation.mutateAsync({
      input: {
        name: repoName.trim(),
        organization: org.trim() || 'torana-integrations',
        defaultBranch: branch.trim() || 'main',
        visibility,
        connectedAppId: linkedAppId || null,
      },
      actor: operator?.email ?? 'operator@torana.io',
    });
    setNotice(
      `${dialogMode === 'create' ? 'Created' : 'Connected'} repository ${org}/${repoName.trim()} (simulated placeholder).`
    );
    setRepoName('');
    setDialogMode(null);
  };

  const handleSync = async (repo: ConnectRepository) => {
    await syncMutation.mutateAsync({
      repoId: repo.id,
      actor: operator?.email ?? 'operator@torana.io',
    });
    setNotice(`Synchronized ${repo.organization}/${repo.name} (simulated).`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Repositories"
        description="Manage GitHub repositories connected to Apache Camel integration applications."
        actions={
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setDialogMode('connect')}>
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Connect repository</span>
            </Button>
            <Button type="button" size="sm" onClick={() => setDialogMode('create')}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create repository</span>
            </Button>
          </div>
        }
      />

      {notice && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100">
          <span>{notice}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)} className="h-6 px-2 text-xs">
            Dismiss
          </Button>
        </div>
      )}

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Repository</TableHead>
                <TableHead>Branch</TableHead>
                <TableHead>Last Commit</TableHead>
                <TableHead>Connected Application</TableHead>
                <TableHead>Sync Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {repos.map((repo) => (
                <TableRow key={repo.id}>
                  <TableCell>
                    <div className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                      {repo.organization}/{repo.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {repo.visibility} · {repo.url}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{repo.defaultBranch}</TableCell>
                  <TableCell className="max-w-[240px]">
                    <div className="font-mono text-xs text-slate-900 dark:text-white">
                      {repo.lastCommitSha}
                    </div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {repo.lastCommitMessage}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    {repo.connectedAppId ? (
                      <Link
                        to={`/connect/applications/${repo.connectedAppId}`}
                        className="font-medium text-[#0057FF] hover:underline dark:text-zinc-200"
                      >
                        {repo.connectedAppName}
                      </Link>
                    ) : (
                      <span className="text-slate-400">Unlinked</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusIndicator status={repo.syncStatus} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button type="button" variant="ghost" size="sm" onClick={() => setViewingRepo(repo)}>
                        View
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleSync(repo)}
                        disabled={syncMutation.isPending}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sync</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Connect / Create Dialog */}
      <DialogPrimitive.Root open={dialogMode !== null} onOpenChange={(open) => !open && setDialogMode(null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
          <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[#CFD9E8] bg-white p-6 text-slate-900 shadow-2xl dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
            <div className="flex items-start justify-between">
              <div>
                <DialogPrimitive.Title className="font-display text-lg font-semibold">
                  {dialogMode === 'create' ? 'Create GitHub Repository' : 'Connect GitHub Repository'}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Simulated placeholder action — no external GitHub API call is executed.
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#24242C]">
                <X className="h-4 w-4" />
              </DialogPrimitive.Close>
            </div>
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium">GitHub organization</label>
                <Input value={org} onChange={(e) => setOrg(e.target.value)} className="font-mono text-xs" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Repository name *</label>
                <Input value={repoName} onChange={(e) => setRepoName(e.target.value)} placeholder="payments-adapter" required className="font-mono text-xs" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium">Default branch</label>
                  <Input value={branch} onChange={(e) => setBranch(e.target.value)} className="font-mono text-xs" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Visibility</label>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value as 'Private' | 'Internal' | 'Public')}
                    className="h-9 w-full rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
                  >
                    <option value="Private">Private</option>
                    <option value="Internal">Internal</option>
                    <option value="Public">Public</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Connect to application (optional)</label>
                <select
                  value={linkedAppId}
                  onChange={(e) => setLinkedAppId(e.target.value)}
                  className="h-9 w-full rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
                >
                  <option value="">None</option>
                  {apps.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <Button type="button" variant="outline" size="sm" onClick={() => setDialogMode(null)}>Cancel</Button>
                <Button type="submit" size="sm" disabled={addMutation.isPending}>
                  {dialogMode === 'create' ? 'Create' : 'Connect'}
                </Button>
              </div>
            </form>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* View Details Dialog */}
      <DialogPrimitive.Root open={Boolean(viewingRepo)} onOpenChange={(open) => !open && setViewingRepo(null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
          <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[#CFD9E8] bg-white p-6 text-slate-900 shadow-2xl dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
            {viewingRepo && (
              <>
                <div className="flex items-start justify-between">
                  <div>
                    <DialogPrimitive.Title className="font-mono text-base font-semibold">
                      {viewingRepo.organization}/{viewingRepo.name}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="mt-1 text-xs text-slate-500">
                      Simulated repository metadata
                    </DialogPrimitive.Description>
                  </div>
                  <DialogPrimitive.Close className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#24242C]">
                    <X className="h-4 w-4" />
                  </DialogPrimitive.Close>
                </div>
                <dl className="mt-4 divide-y divide-[#DCE4F0] text-xs dark:divide-[#282832]">
                  <div className="flex justify-between py-2"><dt className="text-slate-500">URL</dt><dd className="truncate font-mono">{viewingRepo.url}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-slate-500">Default branch</dt><dd className="font-mono">{viewingRepo.defaultBranch}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-slate-500">Visibility</dt><dd>{viewingRepo.visibility}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-slate-500">Last commit</dt><dd className="font-mono">{viewingRepo.lastCommitSha}</dd></div>
                  <div className="flex justify-between py-2"><dt className="text-slate-500">Sync status</dt><dd><StatusIndicator status={viewingRepo.syncStatus} /></dd></div>
                </dl>
              </>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
