import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileJson,
  Globe,
  Info,
  KeyRound,
  KeySquare,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatCard } from '@/src/shared/components/common/StatCard';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { JsonSyntaxViewer } from '@/src/identity/components/jwks/JsonSyntaxViewer';
import { JwksDocumentDialog } from '@/src/identity/components/jwks/JwksDocumentDialog';
import { KeyDetailsDrawer } from '@/src/identity/components/jwks/KeyDetailsDrawer';
import { RotateKeyDialog } from '@/src/identity/components/jwks/RotateKeyDialog';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { Skeleton } from '@/src/shared/components/ui/skeleton';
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
  useJwksDocument,
  useJwksOverview,
  useOidcDiscovery,
  useRotationHistory,
  useSigningKeys,
} from '@/src/identity/hooks/useJwks';
import { useOperatorPermissions } from '@/src/identity/hooks/useOperatorPermissions';
import { cn } from '@/src/shared/lib/utils';
import type { RotateKeyResult, SigningKeyRecord, SigningKeyStatus } from '@/src/identity/types/jwks';

type KeyStatusFilter = 'ALL' | SigningKeyStatus;

const STATUS_FILTERS: Array<{ value: KeyStatusFilter; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'RETIRED', label: 'Retired' },
  { value: 'REVOKED', label: 'Revoked' },
];

type RotationNotice =
  | {
      type: 'success';
      newKid: string;
      previousKid: string | null;
      previousStatus: SigningKeyStatus | null;
      rotatedAt: string;
    }
  | {
      type: 'error';
      message: string;
    };

export function JwksHubPage() {
  const { operator } = useAuth();
  const { isLoading: permissionsLoading, roleNames, hasPermission } = useOperatorPermissions();

  const canReadKeys = hasPermission('keys:read');
  const canRotateKeys = hasPermission('keys:rotate');

  const { data: overview, isLoading: overviewLoading } = useJwksOverview();
  const { data: signingKeys = [], isLoading: keysLoading } = useSigningKeys();
  const { data: jwksDocument, isLoading: docLoading } = useJwksDocument();
  const { data: rotationHistory = [], isLoading: historyLoading } = useRotationHistory();
  const { data: oidcDiscovery } = useOidcDiscovery();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<KeyStatusFilter>('ALL');
  const [selectedKeyKid, setSelectedKeyKid] = useState<string | null>(null);
  const [rotateDialogOpen, setRotateDialogOpen] = useState(false);
  const [showRawJwks, setShowRawJwks] = useState(false);
  const [endpointModal, setEndpointModal] = useState<'jwks' | 'oidc' | null>(null);
  const [copiedField, setCopiedField] = useState<'jwks' | 'oidc' | null>(null);
  const [rotationNotice, setRotationNotice] = useState<RotationNotice | null>(null);

  const selectedKey: SigningKeyRecord | null = useMemo(
    () => signingKeys.find((k) => k.kid === selectedKeyKid) ?? null,
    [signingKeys, selectedKeyKid]
  );

  const filteredKeys = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return signingKeys.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.kid.toLowerCase().includes(query) ||
        item.algorithm.toLowerCase().includes(query) ||
        item.keyType.toLowerCase().includes(query) ||
        item.status.toLowerCase().includes(query) ||
        item.metadata.notes.toLowerCase().includes(query)
      );
    });
  }, [signingKeys, searchQuery, statusFilter]);

  const handleCopyText = async (value: string, field: 'jwks' | 'oidc') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleRotated = (result: RotateKeyResult) => {
    setRotationNotice({
      type: 'success',
      newKid: result.newKey.kid,
      previousKid: result.previousKey?.kid ?? null,
      previousStatus: result.previousKey?.status ?? null,
      rotatedAt: result.rotatedAt,
    });
  };

  const handleRotationError = (message: string) => {
    setRotationNotice({
      type: 'error',
      message,
    });
  };

  if (!permissionsLoading && !canReadKeys) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Signing Keys & JWKS"
          description="Inspect active signing keys, simulated key rotation, public JWKS publication, and OIDC verification metadata."
        />
        <Card>
          <CardContent className="flex items-start gap-3 p-6">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Access restricted by RBAC policy
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Your current role ({roleNames.join(', ') || 'Unassigned'}) does not include the{' '}
                <code className="font-mono text-slate-900 dark:text-white">keys:read</code> permission required to inspect signing keys and JWKS metadata.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Signing Keys & JWKS"
        description="Public signing key inventory, simulated rotation lifecycle, and /.well-known/jwks.json verification metadata."
        actions={
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEndpointModal('jwks')}
              disabled={!jwksDocument}
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Inspect JWKS</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setRotateDialogOpen(true)}
              disabled={permissionsLoading || !canRotateKeys || overviewLoading}
              title={
                canRotateKeys
                  ? 'Simulate signing key rotation'
                  : 'Requires keys:rotate permission'
              }
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rotate Key</span>
            </Button>
          </div>
        }
      />

      {/* Placeholder Simulation Notice */}
      <div
        role="note"
        className="flex flex-col gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-slate-700 sm:flex-row sm:items-center sm:justify-between dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-200"
      >
        <div className="flex items-start gap-2.5 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0057FF] sm:mt-0 dark:text-zinc-200" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-slate-900 dark:text-white">
              Simulated Placeholder Mode:
            </strong>{' '}
            All signing keys, JWKS responses, endpoint statuses, and rotation operations are illustrative frontend simulations and do not modify live Torana Identity signing infrastructure.
          </span>
        </div>
        <span className="shrink-0 font-mono text-[11px] text-slate-500 dark:text-slate-400">
          Public metadata only · No private keys
        </span>
      </div>

      {/* Rotation Feedback Banner */}
      {rotationNotice?.type === 'success' && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-lg border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-950 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100"
        >
          <div className="flex items-start gap-2.5 sm:items-center">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 sm:mt-0 dark:text-emerald-400" aria-hidden="true" />
            <div>
              <span className="font-semibold">Simulated key rotation completed.</span>{' '}
              <span>
                Active key is now{' '}
                <code className="font-mono font-semibold">{rotationNotice.newKid}</code>
                {rotationNotice.previousKid
                  ? `; previous key ${rotationNotice.previousKid} transitioned to ${rotationNotice.previousStatus ?? 'RETIRED'}.`
                  : '.'}
              </span>
              <span className="ml-2 font-mono text-[11px] text-emerald-700 tabular-nums dark:text-emerald-300">
                ({rotationNotice.rotatedAt})
              </span>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setRotationNotice(null)}
            className="h-7 self-end px-2 text-xs text-emerald-800 hover:bg-emerald-100 sm:self-auto dark:text-emerald-200 dark:hover:bg-emerald-900/50"
          >
            Dismiss
          </Button>
        </div>
      )}

      {rotationNotice?.type === 'error' && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-100"
        >
          <div className="flex items-center gap-2.5">
            <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <span>{rotationNotice.message}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setRotationNotice(null)}
            className="h-7 px-2 text-xs"
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* 1. Signing Keys Overview Metrics */}
      {overviewLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        overview && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatCard
              label="Total signing keys"
              value={String(overview.totalKeys)}
              delta="RSA-2048"
              deltaTone="neutral"
              subtext="Across all states"
              icon={KeySquare}
            />
            <StatCard
              label="Active signing keys"
              value={String(overview.activeKeys)}
              delta="RS256"
              deltaTone="positive"
              subtext="Primary token signer"
              icon={ShieldCheck}
            />
            <StatCard
              label="Published public keys"
              value={String(overview.publishedPublicKeys)}
              delta="JWKS"
              deltaTone="positive"
              subtext="In /.well-known/jwks.json"
              icon={Globe}
            />
            <StatCard
              label="Retired / inactive keys"
              value={String(overview.retiredOrInactiveKeys)}
              delta="Verification"
              deltaTone="neutral"
              subtext="Retired, pending, revoked"
              icon={KeyRound}
            />
            <StatCard
              label="Most recent rotation"
              value={
                overview.mostRecentRotationAt
                  ? overview.mostRecentRotationAt.split(' ')[0]
                  : 'Never'
              }
              delta={
                overview.mostRecentRotationAt
                  ? overview.mostRecentRotationAt.split(' ')[1] ?? 'UTC'
                  : '—'
              }
              deltaTone="neutral"
              subtext="Latest key transition"
              icon={Clock}
            />
          </div>
        )
      )}

      {/* 2. Active Signing Key & Key Rotation Policy */}
      <Card className="border-l-4 border-l-[#0057FF] dark:border-l-zinc-300">
        <CardHeader className="flex flex-col gap-3 border-b border-[#CFD9E8] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <CardTitle>Active Signing Key &amp; Key Rotation</CardTitle>
              {overview?.activeKey && <StatusIndicator status={overview.activeKey.status} />}
            </div>
            <CardDescription className="mt-1">
              Current key used to sign issued JWT access and ID tokens, alongside simulated 90-day rotation policy.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {overview?.activeKey && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedKeyKid(overview.activeKey?.kid ?? null)}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect Active Key</span>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={() => setRotateDialogOpen(true)}
              disabled={permissionsLoading || !canRotateKeys || overviewLoading}
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rotate Key</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-5">
          {overviewLoading || !overview ? (
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {/* Active Key Summary */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Currently Active Signing Key
                </div>
                {overview.activeKey ? (
                  <dl className="divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                    <div className="flex items-center justify-between gap-3 py-2">
                      <dt className="text-slate-500 dark:text-slate-400">Key ID (kid)</dt>
                      <dd className="font-mono font-semibold text-slate-900 dark:text-white">
                        {overview.activeKey.kid}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2">
                      <dt className="text-slate-500 dark:text-slate-400">Algorithm &amp; Key</dt>
                      <dd className="font-mono text-slate-800 dark:text-slate-200">
                        {overview.activeKey.algorithm} · {overview.activeKey.keyType}-
                        {overview.activeKey.keySize} ({overview.activeKey.keyUsage})
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2">
                      <dt className="text-slate-500 dark:text-slate-400">Activated at</dt>
                      <dd className="font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {overview.activeKey.activatedAt ?? '—'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2">
                      <dt className="text-slate-500 dark:text-slate-400">SHA-256 fingerprint</dt>
                      <dd className="max-w-[240px] truncate font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {overview.activeKey.metadata.fingerprintSha256}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No active signing key configured.
                  </p>
                )}
              </div>

              {/* Simulated Scheduled Rotation & RBAC Guard */}
              <div className="space-y-2.5 border-t border-slate-200 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0 dark:border-[#282832]">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <CalendarClock className="h-3.5 w-3.5 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                  <span>Scheduled Rotation Policy (Simulated)</span>
                </div>
                <dl className="divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-slate-500 dark:text-slate-400">Rotation cadence</dt>
                    <dd className="font-medium text-slate-900 tabular-nums dark:text-white">
                      Every {overview.rotationSchedule.intervalDays} days (
                      {overview.rotationSchedule.enabled ? 'Enabled' : 'Disabled'})
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-slate-500 dark:text-slate-400">Next scheduled rotation</dt>
                    <dd className="font-mono text-slate-700 tabular-nums dark:text-slate-300">
                      {overview.rotationSchedule.nextScheduledRotationAt}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-slate-500 dark:text-slate-400">JWKS grace window</dt>
                    <dd className="font-mono text-slate-700 tabular-nums dark:text-slate-300">
                      {overview.rotationSchedule.graceWindowHours}h verification retention
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <dt className="text-slate-500 dark:text-slate-400">Operator rotation access</dt>
                    <dd className="text-right">
                      {canRotateKeys ? (
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">
                          Authorized ({roleNames.join(', ') || 'Platform Admin'})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700 dark:text-amber-300">
                          <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>Requires keys:rotate ({roleNames.join(', ') || 'Read-only'})</span>
                        </span>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Key Inventory Table */}
      <Card>
        <CardHeader className="flex flex-col gap-4 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-[#282832]">
          <div>
            <CardTitle>Key Inventory</CardTitle>
            <CardDescription className="mt-1">
              Click any signing key row to inspect lifecycle metadata and its public JWK representation.
            </CardDescription>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search kid, alg, or status..."
                aria-label="Search signing keys"
                className="h-8 pl-8 text-xs"
              />
            </div>

            <div
              role="group"
              aria-label="Filter signing keys by status"
              className="inline-flex flex-wrap items-center rounded-md border border-[#C2CFE3] bg-[#E5ECF6] p-0.5 dark:border-[#30303B] dark:bg-[#141418]"
            >
              {STATUS_FILTERS.map((filter) => {
                const active = statusFilter === filter.value;
                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => setStatusFilter(filter.value)}
                    className={cn(
                      'rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                      active
                        ? 'bg-[#0057FF] text-white shadow-xs dark:bg-[#202027] dark:text-white'
                        : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                    )}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {keysLoading ? (
            <div className="space-y-2 p-5">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : filteredKeys.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No signing keys match the current search or status filter.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Key ID (kid)</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Algorithm</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Activated</TableHead>
                  <TableHead>Retired</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredKeys.map((item) => (
                  <TableRow
                    key={item.kid}
                    onClick={() => setSelectedKeyKid(item.kid)}
                    className="cursor-pointer"
                  >
                    <TableCell className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                      {item.kid}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {item.keyType}-{item.keySize}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{item.algorithm}</TableCell>
                    <TableCell className="font-mono text-xs">{item.keyUsage}</TableCell>
                    <TableCell>
                      <StatusIndicator status={item.status} />
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                      {item.createdAt}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                      {item.activatedAt ?? '—'}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                      {item.retiredAt ?? item.revokedAt ?? '—'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedKeyKid(item.kid);
                        }}
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Inspect</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 4. JWKS Management */}
      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-slate-200 pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-[#282832]">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <CardTitle>JWKS Management</CardTitle>
              {overview && <StatusIndicator status={overview.endpoint.status} />}
            </div>
            <CardDescription className="mt-1">
              Public JSON Web Key Set endpoint served to resource servers and OIDC clients for signature verification.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {overview && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyText(overview.endpoint.jwksUrl, 'jwks')}
                >
                  {copiedField === 'jwks' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedField === 'jwks' ? 'Copied URL' : 'Copy endpoint'}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEndpointModal('jwks')}
                  disabled={!jwksDocument}
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open endpoint</span>
                </Button>
              </>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowRawJwks((prev) => !prev)}
              disabled={docLoading || !jwksDocument}
            >
              {showRawJwks ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{showRawJwks ? 'Hide raw JWKS JSON' : 'View raw JWKS JSON'}</span>
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-5">
          {overviewLoading || !overview ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <dl className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <dt className="text-slate-500 dark:text-slate-400">JWKS endpoint URL</dt>
                <dd className="break-all font-mono font-medium text-[#0057FF] dark:text-zinc-200">
                  {overview.endpoint.jwksUrl}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-slate-500 dark:text-slate-400">Endpoint availability</dt>
                <dd>
                  <StatusIndicator status={overview.endpoint.status} />
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-slate-500 dark:text-slate-400">Last successful retrieval</dt>
                <dd className="font-mono text-slate-800 tabular-nums dark:text-slate-200">
                  {overview.endpoint.lastRetrievedAt}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-slate-500 dark:text-slate-400">Published public keys</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                  {jwksDocument?.keys.length ?? overview.endpoint.publishedKeyCount} public JWK(s)
                </dd>
              </div>
            </dl>
          )}

          {showRawJwks && jwksDocument && (
            <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
              <JsonSyntaxViewer
                data={jwksDocument}
                title="GET /.well-known/jwks.json · Public keys only"
                maxHeightClassName="max-h-96"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* 5. Rotation History & 6. Developer Information */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <CardTitle>Rotation History</CardTitle>
            <CardDescription>
              Simulated key rotation events showing previous and successor key IDs, actor, and execution result.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {historyLoading ? (
              <div className="space-y-2 p-5">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ) : rotationHistory.length === 0 ? (
              <div className="px-6 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                No rotation events recorded yet.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Previous kid</TableHead>
                    <TableHead>New kid</TableHead>
                    <TableHead>Rotated at</TableHead>
                    <TableHead>Initiated by</TableHead>
                    <TableHead>Result</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rotationHistory.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                        {entry.previousKid}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                        {entry.newKid}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                        {entry.rotatedAt}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-700 dark:text-slate-200">
                        {entry.initiatedBy}
                      </TableCell>
                      <TableCell>
                        <StatusIndicator status={entry.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Developer Information */}
        <Card>
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
              <CardTitle>Developer Information</CardTitle>
            </div>
            <CardDescription>
              JWT verification, <code className="font-mono">kid</code> matching, caching, and OIDC discovery references.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 p-5 text-xs">
            <div className="space-y-1">
              <div className="font-medium text-slate-700 dark:text-slate-200">JWKS Endpoint</div>
              <div className="break-all font-mono text-[11px] text-[#0057FF] dark:text-zinc-200">
                {overview?.endpoint.jwksUrl ?? '/.well-known/jwks.json'}
              </div>
            </div>

            <div className="space-y-1 border-t border-slate-200 pt-3 dark:border-[#282832]">
              <div className="font-medium text-slate-700 dark:text-slate-200">
                OIDC Discovery Document
              </div>
              <div className="break-all font-mono text-[11px] text-slate-700 dark:text-slate-300">
                {overview?.endpoint.oidcDiscoveryUrl ?? '/.well-known/openid-configuration'}
              </div>
              {overview && (
                <div className="flex flex-wrap items-center gap-2 pt-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      void handleCopyText(overview.endpoint.oidcDiscoveryUrl, 'oidc')
                    }
                  >
                    {copiedField === 'oidc' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedField === 'oidc' ? 'Copied' : 'Copy discovery URL'}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEndpointModal('oidc')}
                    disabled={!oidcDiscovery}
                  >
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open discovery</span>
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-1 border-t border-slate-200 pt-3 dark:border-[#282832]">
              <div className="font-medium text-slate-700 dark:text-slate-200">
                Supported Signing Algorithms
              </div>
              <p className="font-mono text-slate-700 dark:text-slate-300">
                {(overview?.endpoint.supportedAlgorithms ?? ['RS256']).join(', ')} (RSA PKCS#1 v1.5 SHA-256)
              </p>
            </div>

            <div className="space-y-1 border-t border-slate-200 pt-3 dark:border-[#282832]">
              <div className="font-medium text-slate-700 dark:text-slate-200">
                How <code className="font-mono">kid</code> Selection Works
              </div>
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                Torana embeds a Key ID (<code className="font-mono">kid</code>) in every JWT JOSE header. Resource servers fetch the JWKS JSON, select the public JWK whose{' '}
                <code className="font-mono">kid</code> and <code className="font-mono">alg</code> match the token header, and verify the signature locally.
              </p>
            </div>

            <div className="space-y-1 border-t border-slate-200 pt-3 dark:border-[#282832]">
              <div className="font-medium text-slate-700 dark:text-slate-200">
                Caching &amp; Refresh Considerations
              </div>
              <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                Cache the JWKS response in memory (recommended TTL:{' '}
                <span className="font-mono tabular-nums">
                  {overview?.endpoint.cacheMaxAgeSeconds ?? 3600}s
                </span>
                ) and trigger an out-of-band refresh with rate limiting whenever a valid token arrives with an unrecognized{' '}
                <code className="font-mono">kid</code> during rotation.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Drawers & Dialogs */}
      <KeyDetailsDrawer
        signingKey={selectedKey}
        onClose={() => setSelectedKeyKid(null)}
      />

      <RotateKeyDialog
        open={rotateDialogOpen}
        onOpenChange={setRotateDialogOpen}
        activeKey={overview?.activeKey ?? null}
        initiatedBy={operator?.email ?? 'operator@torana.io'}
        onRotated={handleRotated}
        onError={handleRotationError}
      />

      <JwksDocumentDialog
        open={endpointModal !== null}
        onOpenChange={(open) => !open && setEndpointModal(null)}
        title={
          endpointModal === 'oidc'
            ? 'OIDC Provider Discovery Document (Simulated)'
            : 'Published JWKS Response (Simulated)'
        }
        endpointUrl={
          endpointModal === 'oidc'
            ? overview?.endpoint.oidcDiscoveryUrl ?? '/.well-known/openid-configuration'
            : overview?.endpoint.jwksUrl ?? '/.well-known/jwks.json'
        }
        status={overview?.endpoint.status ?? 'HEALTHY'}
        documentData={endpointModal === 'oidc' ? oidcDiscovery ?? {} : jwksDocument ?? { keys: [] }}
      />
    </div>
  );
}
