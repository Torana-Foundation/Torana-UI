import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  AppWindow,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { AddAppScopesDialog } from '@/src/identity/components/apps/AddAppScopesDialog';
import { parseScopeList, STANDARD_OAUTH_SCOPES } from '@/src/identity/components/apps/scopeCatalog';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { Skeleton } from '@/src/shared/components/ui/skeleton';
import { useOAuthApps, useRegisterOAuthApp } from '@/src/identity/hooks/useOAuthApps';
import { cn } from '@/src/shared/lib/utils';
import type { OAuthAppRegistration } from '@/src/identity/types/iam';

export function AppRegistrationsPage() {
  const { data: apps = [], isLoading, isError, error, refetch } = useOAuthApps();
  const registerMutation = useRegisterOAuthApp();

  // Registration form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['openid', 'profile', 'email']);
  const [customScopeInput, setCustomScopeInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [newlyRegisteredApp, setNewlyRegisteredApp] = useState<OAuthAppRegistration | null>(null);

  // Existing apps list state
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedClientId, setCopiedClientId] = useState<string | null>(null);
  const [scopeDialogOpen, setScopeDialogOpen] = useState(false);
  const [activeAppIdForScopes, setActiveAppIdForScopes] = useState<string | null>(null);

  const activeAppForScopes = useMemo(
    () => apps.find((app) => app.id === activeAppIdForScopes) ?? null,
    [apps, activeAppIdForScopes]
  );

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.clientId.toLowerCase().includes(q) ||
        app.scopes.some((scope) => scope.toLowerCase().includes(q))
    );
  }, [apps, searchQuery]);

  const toggleStandardScope = (scope: string) => {
    setFormError(null);
    setSelectedScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]
    );
  };

  const handleStageCustomScopes = () => {
    const parsed = parseScopeList(customScopeInput);
    if (parsed.length === 0) return;
    setFormError(null);
    setSelectedScopes((prev) => Array.from(new Set([...prev, ...parsed])));
    setCustomScopeInput('');
  };

  const handleResetForm = () => {
    setName('');
    setDescription('');
    setSelectedScopes(['openid', 'profile', 'email']);
    setCustomScopeInput('');
    setFormError(null);
    registerMutation.reset();
  };

  const handleCopyClientId = (clientId: string) => {
    void navigator.clipboard.writeText(clientId);
    setCopiedClientId(clientId);
    window.setTimeout(() => {
      setCopiedClientId((curr) => (curr === clientId ? null : curr));
    }, 1800);
  };

  const handleRegisterSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setNewlyRegisteredApp(null);

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const inlineCustom = parseScopeList(customScopeInput);
    const finalScopes = Array.from(new Set([...selectedScopes, ...inlineCustom]));

    if (!trimmedName) {
      setFormError('Enter the Name of the App.');
      return;
    }

    if (!trimmedDescription) {
      setFormError('Enter a Description of the App.');
      return;
    }

    if (finalScopes.length === 0) {
      setFormError('Select or add at least one OAuth scope.');
      return;
    }

    try {
      const created = await registerMutation.mutateAsync({
        name: trimmedName,
        description: trimmedDescription,
        scopes: finalScopes,
      });
      setNewlyRegisteredApp(created);
      setName('');
      setDescription('');
      setSelectedScopes(['openid', 'profile', 'email']);
      setCustomScopeInput('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to register OAuth application.');
    }
  };

  const openAddScopeDialog = (app: OAuthAppRegistration) => {
    setActiveAppIdForScopes(app.id);
    setScopeDialogOpen(true);
  };

  const customSelectedScopes = useMemo(
    () =>
      selectedScopes.filter(
        (scope) => !STANDARD_OAUTH_SCOPES.some((standard) => standard.scope === scope)
      ),
    [selectedScopes]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="App Registration"
        description="Register OAuth 2.0 / OIDC applications, define requested scopes, and add scopes to existing applications."
      />

      {isError && (
        <Card className="border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-medium text-rose-900 dark:text-rose-200">
                  Unable to load registered OAuth applications
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  {error instanceof Error ? error.message : 'Unexpected API error'}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Left Column: Register New OAuth App */}
        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <CardTitle>Register OAuth Application</CardTitle>
            <CardDescription>
              Provide the application name, purpose description, and initial OAuth scopes.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <form onSubmit={(e) => void handleRegisterSubmit(e)} className="space-y-4" noValidate>
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{formError}</span>
                </div>
              )}

              {newlyRegisteredApp && (
                <div
                  role="status"
                  className="space-y-2 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                >
                  <div className="flex items-center gap-2 font-medium">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>Registered &ldquo;{newlyRegisteredApp.name}&rdquo;</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded border border-emerald-200/80 bg-white px-2.5 py-1.5 dark:border-emerald-800/60 dark:bg-[#141418]">
                    <span className="truncate font-mono text-[11px] text-slate-800 dark:text-slate-200">
                      Client ID: {newlyRegisteredApp.clientId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyClientId(newlyRegisteredApp.clientId)}
                      title="Copy client ID"
                      className="shrink-0 text-slate-500 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    >
                      {copiedClientId === newlyRegisteredApp.clientId ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="oauth-app-name"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Name of the App
                </label>
                <Input
                  id="oauth-app-name"
                  type="text"
                  placeholder="e.g. Customer Analytics Portal"
                  value={name}
                  onChange={(e) => {
                    setFormError(null);
                    setName(e.target.value);
                  }}
                  disabled={registerMutation.isPending}
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="oauth-app-description"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Description of the App
                </label>
                <textarea
                  id="oauth-app-description"
                  rows={3}
                  placeholder="Describe how this application uses Torana OAuth tokens and which resources it accesses..."
                  value={description}
                  onChange={(e) => {
                    setFormError(null);
                    setDescription(e.target.value);
                  }}
                  disabled={registerMutation.isPending}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] focus-visible:border-[#0057FF] disabled:opacity-50 dark:border-[#30303B] dark:bg-[#141418] dark:text-white dark:placeholder:text-slate-400 dark:focus-visible:ring-zinc-400/30 dark:focus-visible:border-zinc-400"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    Scopes
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    {selectedScopes.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {STANDARD_OAUTH_SCOPES.map((item) => {
                    const checked = selectedScopes.includes(item.scope);
                    return (
                      <label
                        key={item.scope}
                        className={cn(
                          'flex cursor-pointer items-start gap-2 rounded-md border p-2 transition-colors',
                          checked
                            ? 'border-[#0057FF]/60 bg-blue-50/70 dark:border-zinc-500 dark:bg-[#202027]'
                            : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-[#282832] dark:bg-[#141418] dark:hover:border-[#424250]'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={registerMutation.isPending}
                          onChange={() => toggleStandardScope(item.scope)}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded accent-[#0057FF] dark:accent-zinc-200"
                        />
                        <div className="min-w-0">
                          <span className="block truncate font-mono text-[11px] font-medium text-slate-900 dark:text-white">
                            {item.scope}
                          </span>
                          <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {item.label}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {/* Custom scope addition */}
                <div className="space-y-1.5 pt-1">
                  <label
                    htmlFor="oauth-custom-scope"
                    className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
                  >
                    Add custom scope(s)
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="oauth-custom-scope"
                      type="text"
                      placeholder="e.g. billing:read, reports:write"
                      value={customScopeInput}
                      disabled={registerMutation.isPending}
                      onChange={(e) => setCustomScopeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleStageCustomScopes();
                        }
                      }}
                      className="h-9 font-mono text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={registerMutation.isPending || !customScopeInput.trim()}
                      onClick={handleStageCustomScopes}
                      className="shrink-0 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add</span>
                    </Button>
                  </div>
                </div>

                {customSelectedScopes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {customSelectedScopes.map((scope) => (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => toggleStandardScope(scope)}
                        title={`Remove ${scope}`}
                        className="inline-flex items-center gap-1 rounded border border-[#0057FF]/40 bg-blue-50 px-2 py-0.5 font-mono text-[11px] text-[#0057FF] transition-colors hover:bg-blue-100 dark:border-zinc-600 dark:bg-[#202027] dark:text-zinc-200 dark:hover:bg-[#24242C]"
                      >
                        <span>{scope}</span>
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4 dark:border-[#282832]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetForm}
                  disabled={registerMutation.isPending}
                >
                  Reset
                </Button>
                <Button type="submit" size="sm" disabled={registerMutation.isPending}>
                  {registerMutation.isPending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Registering...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Register OAuth app</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right Column: Existing Registered OAuth Apps */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
            <div>
              <CardTitle>
                Registered OAuth Applications ({apps.length})
              </CardTitle>
              <CardDescription>
                View registered clients and add additional scopes to existing apps.
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Search registered OAuth apps"
                placeholder="Search apps or scopes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 pl-8 text-xs"
              />
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {isLoading ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-28 w-full" />
                ))}
              </div>
            ) : filteredApps.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300">
                  <AppWindow className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                  {apps.length === 0
                    ? 'No OAuth applications registered yet'
                    : 'No OAuth applications match your search'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {apps.length === 0
                    ? 'Use the registration form on the left to create your first OAuth application.'
                    : 'Try adjusting your search query by app name, client ID, or scope.'}
                </p>
                {searchQuery && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => setSearchQuery('')}
                  >
                    Clear search
                  </Button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-[#282832]">
                {filteredApps.map((app) => (
                  <div key={app.id} className="space-y-3 p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {app.name}
                          </h3>
                          <StatusIndicator status={app.status} />
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                            <span>{app.clientId}</span>
                            <button
                              type="button"
                              onClick={() => handleCopyClientId(app.clientId)}
                              title="Copy client ID"
                              className="text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-white"
                            >
                              {copiedClientId === app.clientId ? (
                                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          </span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="tabular-nums">Updated {app.updatedAt}</span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openAddScopeDialog(app)}
                        className="shrink-0 whitespace-nowrap"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add scope</span>
                      </Button>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {app.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Scopes:
                      </span>
                      {app.scopes.map((scope) => (
                        <span
                          key={scope}
                          className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:border-[#282832] dark:bg-[#141418] dark:text-zinc-200"
                        >
                          {scope}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddAppScopesDialog
        open={scopeDialogOpen}
        onOpenChange={setScopeDialogOpen}
        app={activeAppForScopes}
      />
    </div>
  );
}
