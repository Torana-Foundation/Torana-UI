import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Info, Loader2 } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { useAuth } from '@/src/auth/context/AuthContext';
import { useCreateConnectApp } from '@/src/connect/hooks/useConnect';
import { cn } from '@/src/shared/lib/utils';
import type {
  CamelComponentType,
  ConnectApplication,
  ConnectAppType,
  ConnectEnvironmentName,
  CreateConnectAppWizardPayload,
} from '@/src/connect/types/connect';

const STEPS = [
  { number: 1, label: 'Application Details' },
  { number: 2, label: 'Integration Runtime' },
  { number: 3, label: 'Repository' },
  { number: 4, label: 'Security & Secrets' },
  { number: 5, label: 'Observability' },
  { number: 6, label: 'CI/CD Pipeline' },
  { number: 7, label: 'Review' },
];

const APP_TYPES: ConnectAppType[] = [
  'API Gateway',
  'Event Processor',
  'Batch Integration',
  'EDI / File Adapter',
  'SOAP/REST Bridge',
];

const ALL_COMPONENTS: CamelComponentType[] = [
  'REST',
  'SOAP',
  'Kafka',
  'JMS',
  'Database',
  'SFTP',
  'HTTP',
  'File',
  'Custom Processor',
];

const ALL_ENVS: ConnectEnvironmentName[] = ['Development', 'QA', 'UAT', 'Production'];

const SELECT_CLASS =
  'h-9 w-full rounded-md border border-[#C2CFE3] bg-white px-3 text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white';

export function ConnectCreateAppPage() {
  const navigate = useNavigate();
  const { operator } = useAuth();
  const createMutation = useCreateConnectApp();

  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [createdApp, setCreatedApp] = useState<ConnectApplication | null>(null);

  const [name, setName] = useState('');
  const [appId, setAppId] = useState('');
  const [description, setDescription] = useState('');
  const [appType, setAppType] = useState<ConnectAppType>('Event Processor');
  const [runtimeVersion, setRuntimeVersion] = useState('1.0.0');

  const [camelVersion, setCamelVersion] = useState('4.8.1');
  const [javaVersion, setJavaVersion] = useState('21 LTS');
  const [runtimeProfile, setRuntimeProfile] = useState<ConnectApplication['runtimeProfile']>(
    'Standard (2 vCPU / 4 GB)'
  );
  const [selectedComponents, setSelectedComponents] = useState<CamelComponentType[]>([
    'REST',
    'Kafka',
    'Database',
  ]);

  const [githubOrg, setGithubOrg] = useState('torana-integrations');
  const [repositoryName, setRepositoryName] = useState('');
  const [repositoryVisibility, setRepositoryVisibility] = useState<'Private' | 'Internal' | 'Public'>('Private');
  const [defaultBranch, setDefaultBranch] = useState('main');
  const [projectStructure, setProjectStructure] = useState<ConnectApplication['projectStructure']>('Standard Maven');

  const [toranaIdentityEnabled, setToranaIdentityEnabled] = useState(true);
  const [serviceIdentity, setServiceIdentity] = useState('');
  const [oauthClientId, setOauthClientId] = useState('');
  const [scopesText, setScopesText] = useState('policy:read, events:publish');
  const [permissionsText, setPermissionsText] = useState('connect.route.invoke');
  const [openBaoEnabled, setOpenBaoEnabled] = useState(true);
  const [secretNamespace, setSecretNamespace] = useState('connect-dev');
  const [secretPathsText, setSecretPathsText] = useState('secret/data/connect-dev/app/db');

  const [structuredLogging, setStructuredLogging] = useState(true);
  const [metricsEnabled, setMetricsEnabled] = useState(true);
  const [distributedTracing, setDistributedTracing] = useState(true);
  const [openTelemetryEndpoint, setOpenTelemetryEndpoint] = useState('http://otel-collector.observability:4317');
  const [datadogEnabled, setDatadogEnabled] = useState(true);
  const [healthCheckPath, setHealthCheckPath] = useState('/actuator/health');

  const [buildPipeline, setBuildPipeline] = useState('.github/workflows/build.yml');
  const [testPipeline, setTestPipeline] = useState('.github/workflows/integration-tests.yml');
  const [containerRegistry, setContainerRegistry] = useState('ghcr.io/torana-integrations');
  const [deploymentEnvironments, setDeploymentEnvironments] = useState<ConnectEnvironmentName[]>([
    'Development',
    'QA',
    'UAT',
    'Production',
  ]);
  const [deploymentStrategy, setDeploymentStrategy] = useState<'Rolling' | 'Blue/Green' | 'Canary'>('Rolling');

  const deriveSlug = (val: string) =>
    val
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  const handleNameChange = (val: string) => {
    setName(val);
    if (!appId || appId === deriveSlug(name)) {
      const next = deriveSlug(val);
      setAppId(next);
      setRepositoryName(next);
      setServiceIdentity(next ? `svc-${next}` : '');
      setOauthClientId(next ? `torana-connect-${next}` : '');
      setSecretPathsText(next ? `secret/data/${secretNamespace}/${next}/db` : '');
    }
  };

  const toggleComponent = (cmp: CamelComponentType) => {
    setSelectedComponents((prev) =>
      prev.includes(cmp) ? prev.filter((item) => item !== cmp) : [...prev, cmp]
    );
  };

  const toggleEnv = (env: ConnectEnvironmentName) => {
    setDeploymentEnvironments((prev) =>
      prev.includes(env) ? prev.filter((item) => item !== env) : [...prev, env]
    );
  };

  const validateStep = (targetStep: number): boolean => {
    setError(null);
    if (targetStep === 1) {
      if (!name.trim()) {
        setError('Enter an application name.');
        return false;
      }
      if (!appId.trim()) {
        setError('Enter a unique application ID.');
        return false;
      }
    }
    if (targetStep === 2 && selectedComponents.length === 0) {
      setError('Select at least one Apache Camel integration component.');
      return false;
    }
    if (targetStep === 3 && (!githubOrg.trim() || !repositoryName.trim())) {
      setError('Provide both GitHub organization and repository name.');
      return false;
    }
    if (targetStep === 6 && deploymentEnvironments.length === 0) {
      setError('Select at least one deployment environment.');
      return false;
    }
    return true;
  };

  const goNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(7, s + 1));
    }
  };

  const handleSubmit = async (saveAsDraft: boolean) => {
    if (!validateStep(1)) {
      setStep(1);
      return;
    }
    setError(null);
    const payload: CreateConnectAppWizardPayload = {
      name: name.trim(),
      appId: appId.trim(),
      description: description.trim(),
      appType,
      runtimeVersion: runtimeVersion.trim() || '1.0.0',
      camelVersion,
      javaVersion,
      runtimeProfile,
      selectedComponents,
      githubOrg: githubOrg.trim(),
      repositoryName: repositoryName.trim() || appId.trim(),
      repositoryVisibility,
      defaultBranch: defaultBranch.trim() || 'main',
      projectStructure,
      toranaIdentityEnabled,
      serviceIdentity: serviceIdentity.trim() || `svc-${appId.trim()}`,
      oauthClientId: oauthClientId.trim() || `torana-connect-${appId.trim()}`,
      scopes: scopesText.split(',').map((s) => s.trim()).filter(Boolean),
      permissions: permissionsText.split(',').map((s) => s.trim()).filter(Boolean),
      openBaoEnabled,
      secretNamespace: secretNamespace.trim() || 'connect-dev',
      secretPaths: secretPathsText.split(',').map((s) => s.trim()).filter(Boolean),
      structuredLogging,
      metricsEnabled,
      distributedTracing,
      openTelemetryEndpoint: openTelemetryEndpoint.trim(),
      datadogEnabled,
      healthCheckPath: healthCheckPath.trim() || '/actuator/health',
      cicdProvider: 'GitHub Actions',
      buildPipeline: buildPipeline.trim(),
      testPipeline: testPipeline.trim(),
      containerRegistry: containerRegistry.trim(),
      deploymentEnvironments,
      deploymentStrategy,
      saveAsDraft,
    };

    try {
      const created = await createMutation.mutateAsync({
        payload,
        actor: operator?.email ?? 'operator@torana.io',
      });
      setCreatedApp(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create application.');
    }
  };

  if (createdApp) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Application Provisioning Simulated"
          description="Placeholder result — no external GitHub repository, OpenBao namespace, or CI/CD pipeline was provisioned."
        />
        <Card>
          <CardContent className="space-y-5 p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {createdApp.name} ({createdApp.status === 'DRAFT' ? 'Saved as Draft' : 'Provisioning Initiated'})
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Registered in local Connect placeholder state. Real provisioning will connect to the Spring Boot control plane, GitHub API, Torana Identity, and OpenBao.
                </p>
              </div>
            </div>

            <dl className="grid gap-4 border-y border-[#DCE4F0] py-4 text-xs sm:grid-cols-2 lg:grid-cols-4 dark:border-[#282832]">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Application ID</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white">{createdApp.appId}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Runtime</dt>
                <dd className="mt-0.5 font-mono text-slate-900 dark:text-white">Camel {createdApp.camelVersion} / Java {createdApp.javaVersion}</dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Repository (simulated)</dt>
                <dd className="mt-0.5 truncate font-mono text-[#0057FF] dark:text-zinc-300">
                  {createdApp.githubOrg}/{createdApp.repositoryName}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white">{createdApp.status}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button size="sm" onClick={() => navigate(`/connect/applications/${createdApp.id}`)}>
                Open application workspace
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/connect/applications">View all applications</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create Connect Application"
        description="Configure an independent Apache Camel integration application across runtime, repository, security, observability, and CI/CD."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link to="/connect/applications">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </Link>
          </Button>
        }
      />

      {/* Placeholder notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-slate-700 dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0057FF] dark:text-zinc-200" aria-hidden="true" />
        <span>
          <strong>Placeholder Provisioning:</strong> Completing this wizard simulates application registration and repository/pipeline creation in local frontend state. External systems are not modified.
        </span>
      </div>

      {/* Step Navigation */}
      <nav aria-label="Wizard steps" className="overflow-x-auto pb-1">
        <ol className="flex min-w-max items-center gap-2">
          {STEPS.map((s) => {
            const done = step > s.number;
            const current = step === s.number;
            return (
              <li key={s.number}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.number < step || validateStep(step)) {
                      setStep(s.number);
                    }
                  }}
                  className={cn(
                    'flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors',
                    current
                      ? 'border-[#0057FF] bg-[#0057FF] text-white dark:border-white dark:bg-white dark:text-zinc-950'
                      : done
                        ? 'border-[#BFD1F6] bg-[#E6EFFD] text-[#0057FF] dark:border-[#30303B] dark:bg-[#18181D] dark:text-zinc-200'
                        : 'border-[#CFD9E8] bg-[#F9FBFE] text-slate-600 hover:border-[#0057FF]/50 dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-300'
                  )}
                >
                  <span className="font-mono text-[11px]">
                    {done ? <Check className="h-3.5 w-3.5" /> : s.number}
                  </span>
                  <span>{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {error && (
        <div role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200">
          {error}
        </div>
      )}

      <Card>
        <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
          <CardTitle>
            Step {step} of 7: {STEPS[step - 1].label}
          </CardTitle>
          <CardDescription>
            {step === 1 && 'Define identity metadata and integration application type.'}
            {step === 2 && 'Choose Apache Camel version, Java runtime, resource profile, and starter components.'}
            {step === 3 && 'Configure GitHub repository coordinates and starter project layout.'}
            {step === 4 && 'Bind Torana Identity service credentials and OpenBao secret namespace paths.'}
            {step === 5 && 'Configure structured logs, metrics, OpenTelemetry tracing, and Datadog tags.'}
            {step === 6 && 'Configure GitHub Actions workflows, registry, target environments, and strategy.'}
            {step === 7 && 'Review all configuration before simulating application creation or saving as draft.'}
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          {step === 1 && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="wiz-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Application name *
                </label>
                <Input id="wiz-name" value={name} onChange={(e) => handleNameChange(e.target.value)} placeholder="e.g. Payments Webhook Adapter" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wiz-appid" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Application ID *
                </label>
                <Input id="wiz-appid" value={appId} onChange={(e) => setAppId(e.target.value)} placeholder="payments-webhook-adapter" className="font-mono text-xs" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label htmlFor="wiz-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Description
                </label>
                <textarea
                  id="wiz-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the integration purpose, upstream systems, and downstream targets..."
                  className="w-full rounded-md border border-[#C2CFE3] bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wiz-type" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Application type
                </label>
                <select id="wiz-type" value={appType} onChange={(e) => setAppType(e.target.value as ConnectAppType)} className={SELECT_CLASS}>
                  {APP_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wiz-ver" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Initial runtime version
                </label>
                <Input id="wiz-ver" value={runtimeVersion} onChange={(e) => setRuntimeVersion(e.target.value)} className="font-mono text-xs" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-1.5">
                  <label htmlFor="wiz-camel" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Apache Camel version
                  </label>
                  <select id="wiz-camel" value={camelVersion} onChange={(e) => setCamelVersion(e.target.value)} className={SELECT_CLASS}>
                    <option value="4.8.1">4.8.1 (Latest LTS)</option>
                    <option value="4.7.0">4.7.0</option>
                    <option value="4.6.2">4.6.2</option>
                    <option value="4.4.0">4.4.0 (LTS)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="wiz-java" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Java version
                  </label>
                  <select id="wiz-java" value={javaVersion} onChange={(e) => setJavaVersion(e.target.value)} className={SELECT_CLASS}>
                    <option value="21 LTS">Java 21 LTS</option>
                    <option value="17 LTS">Java 17 LTS</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="wiz-profile" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Runtime configuration profile
                  </label>
                  <select
                    id="wiz-profile"
                    value={runtimeProfile}
                    onChange={(e) => setRuntimeProfile(e.target.value as ConnectApplication['runtimeProfile'])}
                    className={SELECT_CLASS}
                  >
                    <option value="Compact (1 vCPU / 2 GB)">Compact (1 vCPU / 2 GB)</option>
                    <option value="Standard (2 vCPU / 4 GB)">Standard (2 vCPU / 4 GB)</option>
                    <option value="High Throughput (4 vCPU / 8 GB)">High Throughput (4 vCPU / 8 GB)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#DCE4F0] pt-4 dark:border-[#282832]">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Integration components ({selectedComponents.length} selected)
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  {ALL_COMPONENTS.map((cmp) => {
                    const checked = selectedComponents.includes(cmp);
                    return (
                      <label
                        key={cmp}
                        className={cn(
                          'flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors',
                          checked
                            ? 'border-[#0057FF] bg-[#E6EFFD] text-slate-900 dark:border-zinc-200 dark:bg-[#202027] dark:text-white'
                            : 'border-[#CFD9E8] bg-white text-slate-700 hover:border-[#0057FF]/40 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleComponent(cmp)}
                          className="h-3.5 w-3.5 accent-[#0057FF] dark:accent-zinc-200"
                        />
                        <span>{cmp}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="wiz-org" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  GitHub organization *
                </label>
                <Input id="wiz-org" value={githubOrg} onChange={(e) => setGithubOrg(e.target.value)} className="font-mono text-xs" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wiz-repo" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Repository name *
                </label>
                <Input id="wiz-repo" value={repositoryName} onChange={(e) => setRepositoryName(e.target.value)} placeholder={appId || 'my-integration-app'} className="font-mono text-xs" />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wiz-vis" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Visibility
                </label>
                <select
                  id="wiz-vis"
                  value={repositoryVisibility}
                  onChange={(e) => setRepositoryVisibility(e.target.value as 'Private' | 'Internal' | 'Public')}
                  className={SELECT_CLASS}
                >
                  <option value="Private">Private</option>
                  <option value="Internal">Internal</option>
                  <option value="Public">Public</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="wiz-branch" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Default branch
                </label>
                <Input id="wiz-branch" value={defaultBranch} onChange={(e) => setDefaultBranch(e.target.value)} className="font-mono text-xs" />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label htmlFor="wiz-struct" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Initial project structure
                </label>
                <select
                  id="wiz-struct"
                  value={projectStructure}
                  onChange={(e) => setProjectStructure(e.target.value as ConnectApplication['projectStructure'])}
                  className={SELECT_CLASS}
                >
                  <option value="Standard Maven">Standard Maven (src/main/resources/routes/*.yaml)</option>
                  <option value="Multi-Module Maven">Multi-Module Maven (api / routes / processors)</option>
                  <option value="Gradle Kotlin DSL">Gradle Kotlin DSL</option>
                </select>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="space-y-3">
                <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <input
                    type="checkbox"
                    checked={toranaIdentityEnabled}
                    onChange={(e) => setToranaIdentityEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[#0057FF] dark:accent-zinc-200"
                  />
                  <span>Enable Torana Identity integration</span>
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="wiz-svc" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                      Service identity
                    </label>
                    <Input id="wiz-svc" value={serviceIdentity} onChange={(e) => setServiceIdentity(e.target.value)} disabled={!toranaIdentityEnabled} placeholder={`svc-${appId || 'app'}`} className="font-mono text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="wiz-client" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                      OAuth2 client ID
                    </label>
                    <Input id="wiz-client" value={oauthClientId} onChange={(e) => setOauthClientId(e.target.value)} disabled={!toranaIdentityEnabled} placeholder={`torana-connect-${appId || 'app'}`} className="font-mono text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="wiz-scopes" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                      OAuth2 scopes (comma-separated)
                    </label>
                    <Input id="wiz-scopes" value={scopesText} onChange={(e) => setScopesText(e.target.value)} disabled={!toranaIdentityEnabled} className="font-mono text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="wiz-perms" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                      Required permissions
                    </label>
                    <Input id="wiz-perms" value={permissionsText} onChange={(e) => setPermissionsText(e.target.value)} disabled={!toranaIdentityEnabled} className="font-mono text-xs" />
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-[#DCE4F0] pt-4 dark:border-[#282832]">
                <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <input
                    type="checkbox"
                    checked={openBaoEnabled}
                    onChange={(e) => setOpenBaoEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[#0057FF] dark:accent-zinc-200"
                  />
                  <span>Enable OpenBao secrets integration (references only)</span>
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="wiz-ns" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                      Secret namespace
                    </label>
                    <Input id="wiz-ns" value={secretNamespace} onChange={(e) => setSecretNamespace(e.target.value)} disabled={!openBaoEnabled} className="font-mono text-xs" />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="wiz-paths" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                      Secret path references (comma-separated)
                    </label>
                    <Input id="wiz-paths" value={secretPathsText} onChange={(e) => setSecretPathsText(e.target.value)} disabled={!openBaoEnabled} className="font-mono text-xs" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2.5 rounded-md border border-[#CFD9E8] bg-white px-3 py-2.5 text-xs font-medium text-slate-800 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-200">
                  <input type="checkbox" checked={structuredLogging} onChange={(e) => setStructuredLogging(e.target.checked)} className="h-4 w-4 accent-[#0057FF] dark:accent-zinc-200" />
                  <span>Structured JSON logging</span>
                </label>
                <label className="flex items-center gap-2.5 rounded-md border border-[#CFD9E8] bg-white px-3 py-2.5 text-xs font-medium text-slate-800 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-200">
                  <input type="checkbox" checked={metricsEnabled} onChange={(e) => setMetricsEnabled(e.target.checked)} className="h-4 w-4 accent-[#0057FF] dark:accent-zinc-200" />
                  <span>Micrometer / Prometheus metrics</span>
                </label>
                <label className="flex items-center gap-2.5 rounded-md border border-[#CFD9E8] bg-white px-3 py-2.5 text-xs font-medium text-slate-800 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-200">
                  <input type="checkbox" checked={distributedTracing} onChange={(e) => setDistributedTracing(e.target.checked)} className="h-4 w-4 accent-[#0057FF] dark:accent-zinc-200" />
                  <span>OpenTelemetry distributed tracing</span>
                </label>
                <label className="flex items-center gap-2.5 rounded-md border border-[#CFD9E8] bg-white px-3 py-2.5 text-xs font-medium text-slate-800 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-200">
                  <input type="checkbox" checked={datadogEnabled} onChange={(e) => setDatadogEnabled(e.target.checked)} className="h-4 w-4 accent-[#0057FF] dark:accent-zinc-200" />
                  <span>Datadog integration (placeholder)</span>
                </label>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="wiz-otel" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    OpenTelemetry OTLP endpoint
                  </label>
                  <Input id="wiz-otel" value={openTelemetryEndpoint} onChange={(e) => setOpenTelemetryEndpoint(e.target.value)} disabled={!distributedTracing} className="font-mono text-xs" />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="wiz-health" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Health check path
                  </label>
                  <Input id="wiz-health" value={healthCheckPath} onChange={(e) => setHealthCheckPath(e.target.value)} className="font-mono text-xs" />
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    CI/CD provider
                  </label>
                  <Input value="GitHub Actions" disabled className="text-xs" />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="wiz-strat" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Deployment strategy
                  </label>
                  <select
                    id="wiz-strat"
                    value={deploymentStrategy}
                    onChange={(e) => setDeploymentStrategy(e.target.value as 'Rolling' | 'Blue/Green' | 'Canary')}
                    className={SELECT_CLASS}
                  >
                    <option value="Rolling">Rolling update</option>
                    <option value="Blue/Green">Blue/Green</option>
                    <option value="Canary">Canary</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="wiz-build" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Build pipeline workflow
                  </label>
                  <Input id="wiz-build" value={buildPipeline} onChange={(e) => setBuildPipeline(e.target.value)} className="font-mono text-xs" />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="wiz-test" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Test pipeline workflow
                  </label>
                  <Input id="wiz-test" value={testPipeline} onChange={(e) => setTestPipeline(e.target.value)} className="font-mono text-xs" />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label htmlFor="wiz-reg" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Container registry
                  </label>
                  <Input id="wiz-reg" value={containerRegistry} onChange={(e) => setContainerRegistry(e.target.value)} className="font-mono text-xs" />
                </div>
              </div>

              <div className="space-y-2 border-t border-[#DCE4F0] pt-4 dark:border-[#282832]">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Target deployment environments
                </div>
                <div className="flex flex-wrap gap-2">
                  {ALL_ENVS.map((env) => {
                    const checked = deploymentEnvironments.includes(env);
                    return (
                      <label
                        key={env}
                        className={cn(
                          'flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                          checked
                            ? 'border-[#0057FF] bg-[#E6EFFD] text-slate-900 dark:border-zinc-200 dark:bg-[#202027] dark:text-white'
                            : 'border-[#CFD9E8] bg-white text-slate-700 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEnv(env)}
                          className="h-3.5 w-3.5 accent-[#0057FF] dark:accent-zinc-200"
                        />
                        <span>{env}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 7 && (
            <dl className="divide-y divide-[#DCE4F0] text-xs dark:divide-[#282832]">
              <div className="grid gap-1 py-2.5 sm:grid-cols-3">
                <dt className="text-slate-500 dark:text-slate-400">Application</dt>
                <dd className="sm:col-span-2 font-medium text-slate-900 dark:text-white">
                  {name || '—'} · <span className="font-mono">{appId || '—'}</span> ({appType})
                </dd>
              </div>
              <div className="grid gap-1 py-2.5 sm:grid-cols-3">
                <dt className="text-slate-500 dark:text-slate-400">Runtime</dt>
                <dd className="sm:col-span-2 font-mono text-slate-900 dark:text-white">
                  Camel {camelVersion} · Java {javaVersion} · {runtimeProfile}
                </dd>
              </div>
              <div className="grid gap-1 py-2.5 sm:grid-cols-3">
                <dt className="text-slate-500 dark:text-slate-400">Components</dt>
                <dd className="sm:col-span-2 text-slate-900 dark:text-white">
                  {selectedComponents.join(', ') || 'None'}
                </dd>
              </div>
              <div className="grid gap-1 py-2.5 sm:grid-cols-3">
                <dt className="text-slate-500 dark:text-slate-400">Repository</dt>
                <dd className="sm:col-span-2 font-mono text-slate-900 dark:text-white">
                  {githubOrg}/{repositoryName || appId} ({repositoryVisibility}, {defaultBranch}, {projectStructure})
                </dd>
              </div>
              <div className="grid gap-1 py-2.5 sm:grid-cols-3">
                <dt className="text-slate-500 dark:text-slate-400">Security &amp; OpenBao</dt>
                <dd className="sm:col-span-2 text-slate-900 dark:text-white">
                  Torana Identity: {toranaIdentityEnabled ? 'Enabled' : 'Disabled'} · OpenBao: {openBaoEnabled ? secretNamespace : 'Disabled'}
                </dd>
              </div>
              <div className="grid gap-1 py-2.5 sm:grid-cols-3">
                <dt className="text-slate-500 dark:text-slate-400">Observability</dt>
                <dd className="sm:col-span-2 text-slate-900 dark:text-white">
                  Logging: {structuredLogging ? 'On' : 'Off'} · Metrics: {metricsEnabled ? 'On' : 'Off'} · OTel Tracing: {distributedTracing ? 'On' : 'Off'} · Datadog: {datadogEnabled ? 'Placeholder' : 'Off'}
                </dd>
              </div>
              <div className="grid gap-1 py-2.5 sm:grid-cols-3">
                <dt className="text-slate-500 dark:text-slate-400">CI/CD</dt>
                <dd className="sm:col-span-2 text-slate-900 dark:text-white">
                  GitHub Actions · {deploymentStrategy} · {deploymentEnvironments.join(', ')}
                </dd>
              </div>
            </dl>
          )}
        </CardContent>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#CFD9E8] px-6 py-4 dark:border-[#282832]">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1 || createMutation.isPending}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Previous</span>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild type="button" variant="ghost" size="sm">
              <Link to="/connect/applications">Cancel</Link>
            </Button>
            {step === 7 ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={createMutation.isPending}
                  onClick={() => void handleSubmit(true)}
                >
                  Save as Draft
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={createMutation.isPending}
                  onClick={() => void handleSubmit(false)}
                >
                  {createMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Create Application</span>
                </Button>
              </>
            ) : (
              <Button type="button" size="sm" onClick={goNext}>
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
