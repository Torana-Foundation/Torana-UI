import { useMemo, useState } from 'react';
import {
  Bot,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Plus,
  Server,
  ServerCog,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { ConfirmActionDialog } from '@/src/shared/components/common/ConfirmActionDialog';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { useAgents } from '@/src/identity/hooks/useAgents';
import { useUsers } from '@/src/identity/hooks/useUsers';
import type {
  CreateForgeProjectPayload,
  ForgeBackendAuthMode,
  ForgeBackendService,
  ForgeBackendType,
  ForgeDepartment,
  ForgeDepartmentAgent,
  ForgeEnvironment,
  ForgeProject,
  ForgeProjectStatus,
} from '@/src/forge/types/forge';

interface CreateProjectFormProps {
  initialProject?: ForgeProject | null;
  isSubmitting?: boolean;
  onCancel: () => void;
  onSubmit: (payload: CreateForgeProjectPayload, mode: ForgeProjectStatus) => void;
}

const BACKEND_TYPES: ForgeBackendType[] = [
  'REST API',
  'GraphQL',
  'gRPC',
  'Spring Boot',
  'Microservice',
  'Worker',
];

const BACKEND_AUTH_MODES: ForgeBackendAuthMode[] = ['OAuth2', 'mTLS', 'API Key', 'None'];
const ENVIRONMENTS: ForgeEnvironment[] = ['Development', 'Staging', 'Production'];

const SELECT_CLASS =
  'h-9 w-full rounded-lg border border-[#C9D5E8] bg-white px-3 text-sm text-slate-900 shadow-[0_1px_1px_rgba(7,11,20,0.03)] transition-[border-color,box-shadow,background-color] duration-150 hover:border-[#AEC0DB] focus-visible:border-[#0057FF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0057FF]/12 disabled:opacity-50 dark:border-[#30303B] dark:bg-[#141418] dark:text-white dark:shadow-none dark:hover:border-[#424250] dark:focus-visible:border-zinc-400 dark:focus-visible:ring-zinc-400/20';

const TEXTAREA_CLASS =
  'w-full rounded-lg border border-[#C9D5E8] bg-white px-3 py-2 text-sm text-slate-900 shadow-[0_1px_1px_rgba(7,11,20,0.03)] transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-slate-400 hover:border-[#AEC0DB] focus-visible:border-[#0057FF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0057FF]/12 disabled:opacity-50 dark:border-[#30303B] dark:bg-[#141418] dark:text-white dark:shadow-none dark:placeholder:text-zinc-500 dark:hover:border-[#424250] dark:focus-visible:border-zinc-400 dark:focus-visible:ring-zinc-400/20';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function createEmptyBackend(): ForgeBackendService {
  return {
    id: uid('bck'),
    name: '',
    type: 'REST API',
    baseUrl: '',
    authMode: 'OAuth2',
    description: '',
  };
}

function createEmptyAgent(): ForgeDepartmentAgent {
  return {
    id: uid('fag'),
    name: '',
    clientId: '',
    role: '',
    modelOrRuntime: 'OAuth2 Client Credentials',
    source: 'new',
  };
}

function createEmptyDepartment(index: number): ForgeDepartment {
  return {
    id: uid('dept'),
    name: '',
    code: `DEPT-${String(index + 1).padStart(2, '0')}`,
    description: '',
    humanPrincipal: {
      name: '',
      email: '',
      role: 'Department Principal',
    },
    agents: [createEmptyAgent()],
    backends: [createEmptyBackend()],
  };
}

export function CreateProjectForm({
  initialProject,
  isSubmitting = false,
  onCancel,
  onSubmit,
}: CreateProjectFormProps) {
  const { data: directoryUsers = [] } = useUsers();
  const { data: directoryAgents = [] } = useAgents();

  const [name, setName] = useState(initialProject?.name ?? '');
  const [slug, setSlug] = useState(initialProject?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProject?.slug));
  const [description, setDescription] = useState(initialProject?.description ?? '');
  const [environment, setEnvironment] = useState<ForgeEnvironment>(
    initialProject?.environment ?? 'Development'
  );
  const [departments, setDepartments] = useState<ForgeDepartment[]>(() =>
    initialProject?.departments.length
      ? structuredClone(initialProject.departments)
      : [createEmptyDepartment(0)]
  );
  const [collapsedDepts, setCollapsedDepts] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [generatedNotice, setGeneratedNotice] = useState<{
    count: number;
    yaml: string;
  } | null>(null);
  const [copiedYaml, setCopiedYaml] = useState(false);
  const [pendingOverwrite, setPendingOverwrite] = useState<
    | {
        mode: 'single';
        deptId: string;
        backendId: string;
        backendName: string;
        currentUrl: string;
        nextUrl: string;
      }
    | {
        mode: 'all';
        count: number;
        sampleCurrentUrl: string;
        sampleNextUrl: string;
      }
    | null
  >(null);

  const buildYamlPreview = (depts: ForgeDepartment[], projectSlug: string) => {
    const yamlLines = [
      `torana:`,
      `  forge:`,
      `    project: ${projectSlug}`,
      `    environment: ${environment.toLowerCase()}`,
      `    backends:`,
      ...depts.flatMap((dept, idx) => {
        const dName = dept.name.trim() || `Department ${idx + 1}`;
        return dept.backends
          .filter((b) => b.name.trim() && b.baseUrl.trim())
          .map(
            (b) =>
              `      - name: "${b.name.trim()}"\n        department: "${dName}"\n        type: "${b.type}"\n        authMode: "${b.authMode}"\n        baseUrl: "${b.baseUrl.trim()}"`
          );
      }),
    ];
    return yamlLines.join('\n');
  };

  const applySingleBackendGeneration = (deptId: string, backendId: string) => {
    setError(null);
    const projectSlug = slug.trim() || slugify(name.trim()) || 'forge-project';
    const envSegment =
      environment === 'Production' ? 'internal' : `${environment.toLowerCase()}.internal`;

    const updatedDepts = departments.map((dept, deptIdx) => {
      if (dept.id !== deptId) return dept;
      const deptLabel = dept.name.trim() || `Department ${deptIdx + 1}`;
      const deptSlug = slugify(dept.code.trim() || deptLabel) || `dept-${deptIdx + 1}`;

      return {
        ...dept,
        backends: dept.backends.map((b, bIdx) => {
          if (b.id !== backendId) return b;
          const generatedName =
            b.name.trim() ||
            (bIdx === 0 ? `${deptLabel} API` : `${deptLabel} Service ${bIdx + 1}`);
          const svcSlug = slugify(generatedName) || `${deptSlug}-${bIdx + 1}`;
          return {
            ...b,
            name: generatedName,
            type: b.type || 'Spring Boot',
            baseUrl: `https://${projectSlug}.${envSegment}/api/v1/${deptSlug}/${svcSlug}`,
            authMode: b.authMode || 'OAuth2',
            description:
              b.description.trim() ||
              `Generated backend scaffold for ${generatedName} (${environment}).`,
          };
        }),
      };
    });

    setDepartments(updatedDepts);
    setGeneratedNotice({
      count: 1,
      yaml: buildYamlPreview(updatedDepts, projectSlug),
    });
    setCopiedYaml(false);
  };

  const handleGenerateSingleBackend = (deptId: string, backendId: string) => {
    const deptIdx = departments.findIndex((d) => d.id === deptId);
    const dept = departments[deptIdx];
    if (!dept) return;
    const bIdx = dept.backends.findIndex((b) => b.id === backendId);
    const backend = dept.backends[bIdx];
    if (!backend) return;

    const currentUrl = backend.baseUrl.trim();
    if (currentUrl) {
      const projectSlug = slug.trim() || slugify(name.trim()) || 'forge-project';
      const envSegment =
        environment === 'Production' ? 'internal' : `${environment.toLowerCase()}.internal`;
      const deptLabel = dept.name.trim() || `Department ${deptIdx + 1}`;
      const deptSlug = slugify(dept.code.trim() || deptLabel) || `dept-${deptIdx + 1}`;
      const generatedName =
        backend.name.trim() ||
        (bIdx === 0 ? `${deptLabel} API` : `${deptLabel} Service ${bIdx + 1}`);
      const svcSlug = slugify(generatedName) || `${deptSlug}-${bIdx + 1}`;
      const nextUrl = `https://${projectSlug}.${envSegment}/api/v1/${deptSlug}/${svcSlug}`;

      setPendingOverwrite({
        mode: 'single',
        deptId,
        backendId,
        backendName: generatedName,
        currentUrl,
        nextUrl,
      });
      return;
    }

    applySingleBackendGeneration(deptId, backendId);
  };

  const applyAllBackendsGeneration = (overwriteExisting: boolean) => {
    setError(null);
    const projectSlug = slug.trim() || slugify(name.trim()) || 'forge-project';
    const envSegment =
      environment === 'Production' ? 'internal' : `${environment.toLowerCase()}.internal`;

    let updatedCount = 0;
    const updatedDepts = departments.map((dept, index) => {
      const deptLabel = dept.name.trim() || `Department ${index + 1}`;
      const deptSlug = slugify(dept.code.trim() || deptLabel) || `dept-${index + 1}`;

      if (overwriteExisting) {
        return {
          ...dept,
          backends: dept.backends.map((b, bIdx) => {
            const generatedName =
              b.name.trim() ||
              (bIdx === 0 ? `${deptLabel} API` : `${deptLabel} Service ${bIdx + 1}`);
            const svcSlug = slugify(generatedName) || `${deptSlug}-${bIdx + 1}`;
            updatedCount += 1;
            return {
              ...b,
              name: generatedName,
              type: b.type || 'Spring Boot',
              baseUrl: `https://${projectSlug}.${envSegment}/api/v1/${deptSlug}/${svcSlug}`,
              authMode: b.authMode || 'OAuth2',
              description:
                b.description.trim() ||
                `Generated backend scaffold for ${generatedName} (${environment}).`,
            };
          }),
        };
      }

      const generated: ForgeBackendService = {
        id: uid('bck'),
        name: `${deptLabel} API`,
        type: 'Spring Boot',
        baseUrl: `https://${projectSlug}.${envSegment}/api/v1/${deptSlug}`,
        authMode: 'OAuth2',
        description: `Generated backend scaffold for ${deptLabel} (${environment}).`,
      };

      const hasOnlyBlankRow =
        dept.backends.length === 1 &&
        !dept.backends[0].name.trim() &&
        !dept.backends[0].baseUrl.trim();

      if (hasOnlyBlankRow) {
        updatedCount += 1;
        return { ...dept, backends: [generated] };
      }

      updatedCount += 1;
      return { ...dept, backends: [...dept.backends, generated] };
    });

    setDepartments(updatedDepts);
    setGeneratedNotice({
      count: updatedCount,
      yaml: buildYamlPreview(updatedDepts, projectSlug),
    });
    setCopiedYaml(false);
  };

  const handleGenerateBackend = () => {
    const projectSlug = slug.trim() || slugify(name.trim()) || 'forge-project';
    const envSegment =
      environment === 'Production' ? 'internal' : `${environment.toLowerCase()}.internal`;

    const existingWithUrls = departments.flatMap((dept, dIdx) => {
      const deptLabel = dept.name.trim() || `Department ${dIdx + 1}`;
      const deptSlug = slugify(dept.code.trim() || deptLabel) || `dept-${dIdx + 1}`;
      return dept.backends
        .map((b, bIdx) => {
          const generatedName =
            b.name.trim() ||
            (bIdx === 0 ? `${deptLabel} API` : `${deptLabel} Service ${bIdx + 1}`);
          const svcSlug = slugify(generatedName) || `${deptSlug}-${bIdx + 1}`;
          return {
            currentUrl: b.baseUrl.trim(),
            nextUrl: `https://${projectSlug}.${envSegment}/api/v1/${deptSlug}/${svcSlug}`,
          };
        })
        .filter((item) => item.currentUrl.length > 0);
    });

    if (existingWithUrls.length > 0) {
      setPendingOverwrite({
        mode: 'all',
        count: existingWithUrls.length,
        sampleCurrentUrl: existingWithUrls[0].currentUrl,
        sampleNextUrl: existingWithUrls[0].nextUrl,
      });
      return;
    }

    applyAllBackendsGeneration(false);
  };

  const handleCopyGeneratedYaml = async () => {
    if (!generatedNotice) return;
    try {
      await navigator.clipboard.writeText(generatedNotice.yaml);
      setCopiedYaml(true);
      setTimeout(() => setCopiedYaml(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const summary = useMemo(() => {
    const totalAgents = departments.reduce((acc, d) => acc + d.agents.length, 0);
    const totalBackends = departments.reduce((acc, d) => acc + d.backends.length, 0);
    const assignedPrincipals = departments.filter(
      (d) => d.humanPrincipal.name.trim().length > 0 && d.humanPrincipal.email.trim().length > 0
    ).length;
    return {
      departments: departments.length,
      totalAgents,
      totalBackends,
      assignedPrincipals,
    };
  }, [departments]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const updateDepartment = (deptId: string, updater: (dept: ForgeDepartment) => ForgeDepartment) => {
    setDepartments((prev) => prev.map((dept) => (dept.id === deptId ? updater(dept) : dept)));
  };

  const handleAddDepartment = () => {
    const next = createEmptyDepartment(departments.length);
    setDepartments((prev) => [...prev, next]);
  };

  const handleDuplicateDepartment = (dept: ForgeDepartment) => {
    const copy: ForgeDepartment = {
      ...structuredClone(dept),
      id: uid('dept'),
      name: dept.name ? `${dept.name} (Copy)` : '',
      code: dept.code ? `${dept.code}-COPY` : `DEPT-${departments.length + 1}`,
      agents: dept.agents.map((a) => ({ ...a, id: uid('fag') })),
      backends: dept.backends.map((b) => ({ ...b, id: uid('bck') })),
    };
    setDepartments((prev) => [...prev, copy]);
  };

  const handleRemoveDepartment = (deptId: string) => {
    setDepartments((prev) => prev.filter((d) => d.id !== deptId));
  };

  const handleSelectDirectoryUser = (deptId: string, userId: string) => {
    if (!userId) {
      updateDepartment(deptId, (d) => ({
        ...d,
        humanPrincipal: { name: '', email: '', role: 'Department Principal' },
      }));
      return;
    }
    const found = directoryUsers.find((u) => u.id === userId);
    if (!found) return;
    updateDepartment(deptId, (d) => ({
      ...d,
      humanPrincipal: {
        userId: found.id,
        name: found.name,
        email: found.email,
        role: d.humanPrincipal.role || 'Department Principal',
      },
    }));
  };

  const handleAttachExistingAgent = (deptId: string, agentId: string) => {
    const found = directoryAgents.find((a) => a.id === agentId);
    if (!found) return;
    updateDepartment(deptId, (d) => {
      if (d.agents.some((a) => a.existingAgentId === found.id || a.clientId === found.clientId)) {
        return d;
      }
      const nextAgent: ForgeDepartmentAgent = {
        id: uid('fag'),
        name: found.name,
        clientId: found.clientId,
        role: found.type.replace('_', ' '),
        modelOrRuntime: `${found.authMethod} · Directory Agent`,
        source: 'existing',
        existingAgentId: found.id,
      };
      // Replace a single blank starter row if user hasn't typed into it
      const hasOnlyBlankRow =
        d.agents.length === 1 && !d.agents[0].name.trim() && !d.agents[0].clientId.trim();
      return {
        ...d,
        agents: hasOnlyBlankRow ? [nextAgent] : [...d.agents, nextAgent],
      };
    });
  };

  const validateAndSubmit = (mode: ForgeProjectStatus) => {
    setError(null);
    const trimmedName = name.trim();
    const finalSlug = (slug.trim() || slugify(trimmedName)).trim();

    if (!trimmedName) {
      setError('Project name is required.');
      return;
    }
    if (!finalSlug) {
      setError('Project identifier (slug) is required.');
      return;
    }
    if (departments.length === 0) {
      setError('Add at least one department to the project.');
      return;
    }

    if (mode === 'ACTIVE') {
      for (let i = 0; i < departments.length; i += 1) {
        const d = departments[i];
        const label = d.name.trim() || `Department ${i + 1}`;
        if (!d.name.trim()) {
          setError(`Department ${i + 1} requires a name.`);
          return;
        }
        if (!d.humanPrincipal.name.trim() || !d.humanPrincipal.email.trim()) {
          setError(`"${label}" requires a Human Principal name and email.`);
          return;
        }
        const validAgents = d.agents.filter((a) => a.name.trim().length > 0);
        if (validAgents.length === 0) {
          setError(`"${label}" requires at least one AI agent.`);
          return;
        }
        const validBackends = d.backends.filter(
          (b) => b.name.trim().length > 0 && b.baseUrl.trim().length > 0
        );
        if (validBackends.length === 0) {
          setError(`"${label}" requires at least one backend with a name and endpoint URL.`);
          return;
        }
      }
    }

    const cleanedDepartments: ForgeDepartment[] = departments.map((d, idx) => ({
      ...d,
      name: d.name.trim() || `Department ${idx + 1}`,
      code: d.code.trim() || `DEPT-${String(idx + 1).padStart(2, '0')}`,
      description: d.description.trim(),
      humanPrincipal: {
        userId: d.humanPrincipal.userId,
        name: d.humanPrincipal.name.trim(),
        email: d.humanPrincipal.email.trim(),
        role: d.humanPrincipal.role.trim() || 'Department Principal',
      },
      agents: d.agents
        .filter((a) => a.name.trim().length > 0 || a.clientId.trim().length > 0)
        .map((a) => ({
          ...a,
          name: a.name.trim(),
          clientId: a.clientId.trim() || `torana-agent-${slugify(a.name || 'service')}`,
          role: a.role.trim() || 'AI Agent',
          modelOrRuntime: a.modelOrRuntime.trim() || 'OAuth2 Client Credentials',
        })),
      backends: d.backends
        .filter((b) => b.name.trim().length > 0 || b.baseUrl.trim().length > 0)
        .map((b) => ({
          ...b,
          name: b.name.trim(),
          baseUrl: b.baseUrl.trim(),
          description: b.description.trim(),
        })),
    }));

    onSubmit(
      {
        name: trimmedName,
        slug: finalSlug,
        description: description.trim(),
        environment,
        status: mode,
        departments: cleanedDepartments,
      },
      mode
    );
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        validateAndSubmit('ACTIVE');
      }}
      className="space-y-6"
    >
      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="rounded p-0.5 text-rose-700 hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-900/40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Section 1: Project Details */}
      <section className="torana-card overflow-hidden rounded-xl border border-[#D2DCEB] bg-white dark:border-[#282832] dark:bg-[#18181D]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5F2] px-6 py-4 dark:border-[#282832]">
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-slate-900 dark:text-white">
              1. Project Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
              Define the core Torana Forge workspace metadata and target deployment environment.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums dark:text-zinc-400">
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                {summary.departments}
              </strong>{' '}
              departments
            </span>
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                {summary.assignedPrincipals}
              </strong>
              /{summary.departments} principals
            </span>
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                {summary.totalAgents}
              </strong>{' '}
              AI agents
            </span>
            <span>
              <strong className="font-semibold text-slate-900 dark:text-white">
                {summary.totalBackends}
              </strong>{' '}
              backends
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 px-6 py-5 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="forge-project-name"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Project name <span className="text-rose-500">*</span>
            </label>
            <Input
              id="forge-project-name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g., Claims Automation Hub"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="forge-project-slug"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Project identifier <span className="text-rose-500">*</span>
            </label>
            <Input
              id="forge-project-slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="claims-automation-hub"
              className="font-mono text-xs"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="forge-project-env"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Environment
            </label>
            <select
              id="forge-project-env"
              value={environment}
              onChange={(e) => setEnvironment(e.target.value as ForgeEnvironment)}
              disabled={isSubmitting}
              className={SELECT_CLASS}
            >
              {ENVIRONMENTS.map((env) => (
                <option key={env} value={env}>
                  {env}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2 lg:col-span-3">
            <label
              htmlFor="forge-project-desc"
              className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
            >
              Description
            </label>
            <textarea
              id="forge-project-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the business scope, ownership boundaries, and integration goals for this project."
              disabled={isSubmitting}
              className={TEXTAREA_CLASS}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Departments */}
      <section className="torana-card overflow-hidden rounded-xl border border-[#D2DCEB] bg-white dark:border-[#282832] dark:bg-[#18181D]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE5F2] px-6 py-4 dark:border-[#282832]">
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-slate-900 dark:text-white">
              2. Departments, Principals, AI Agents &amp; Backends
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
              Each project can contain multiple departments. Assign a Human Principal, one or more
              AI agents, and multiple backend services to each department.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleAddDepartment}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Department</span>
          </Button>
        </div>

        <div className="divide-y divide-[#DCE5F2] dark:divide-[#282832]">
          {departments.map((dept, deptIndex) => {
            const isCollapsed = Boolean(collapsedDepts[dept.id]);
            return (
              <div key={dept.id} className="px-6 py-5">
                {/* Department Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedDepts((prev) => ({ ...prev, [dept.id]: !prev[dept.id] }))
                    }
                    className="group flex min-w-0 items-center gap-2.5 text-left focus-visible:outline-none"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 dark:text-zinc-500" />
                    )}
                    <Building2
                      className="h-4 w-4 shrink-0 text-[#0057FF] dark:text-zinc-300"
                      aria-hidden="true"
                    />
                    <span className="font-display text-sm font-semibold text-slate-900 group-hover:underline dark:text-white">
                      {dept.name.trim() || `Department ${deptIndex + 1}`}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-500">
                      {dept.code || `DEPT-${String(deptIndex + 1).padStart(2, '0')}`}
                    </span>
                    <span className="hidden text-xs text-slate-500 tabular-nums sm:inline dark:text-zinc-500">
                      · {dept.agents.length} agent{dept.agents.length === 1 ? '' : 's'} ·{' '}
                      {dept.backends.length} backend{dept.backends.length === 1 ? '' : 's'}
                    </span>
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDuplicateDepartment(dept)}
                      className="h-8 px-2.5 text-xs"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">Duplicate</span>
                    </Button>
                    {departments.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveDepartment(dept.id)}
                        className="h-8 px-2.5 text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Remove</span>
                      </Button>
                    )}
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="mt-5 space-y-6 pl-0 sm:pl-6">
                    {/* Department Metadata */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`${dept.id}-name`}
                          className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                        >
                          Department name <span className="text-rose-500">*</span>
                        </label>
                        <Input
                          id={`${dept.id}-name`}
                          value={dept.name}
                          onChange={(e) =>
                            updateDepartment(dept.id, (d) => ({ ...d, name: e.target.value }))
                          }
                          placeholder="e.g., Claims Triage"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor={`${dept.id}-code`}
                          className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                        >
                          Department code
                        </label>
                        <Input
                          id={`${dept.id}-code`}
                          value={dept.code}
                          onChange={(e) =>
                            updateDepartment(dept.id, (d) => ({
                              ...d,
                              code: e.target.value.toUpperCase(),
                            }))
                          }
                          placeholder="CLM-TRG"
                          className="font-mono text-xs"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor={`${dept.id}-desc`}
                          className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                        >
                          Scope / description
                        </label>
                        <Input
                          id={`${dept.id}-desc`}
                          value={dept.description}
                          onChange={(e) =>
                            updateDepartment(dept.id, (d) => ({
                              ...d,
                              description: e.target.value,
                            }))
                          }
                          placeholder="Primary responsibility of this department"
                        />
                      </div>
                    </div>

                    {/* Human Principal */}
                    <div className="border-t border-[#E6ECF5] pt-5 dark:border-[#26262F]">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                          <UserCheck
                            className="h-4 w-4 text-[#0057FF] dark:text-zinc-300"
                            aria-hidden="true"
                          />
                          <span>Human Principal</span>
                          <span className="text-xs font-normal text-slate-500 dark:text-zinc-500">
                            Accountable owner for approvals &amp; escalation
                          </span>
                        </h3>
                        {directoryUsers.length > 0 && (
                          <div className="w-full sm:w-64">
                            <select
                              aria-label={`Select directory user as human principal for ${dept.name || `Department ${deptIndex + 1}`}`}
                              value={dept.humanPrincipal.userId ?? ''}
                              onChange={(e) => handleSelectDirectoryUser(dept.id, e.target.value)}
                              className={`${SELECT_CLASS} h-8 text-xs`}
                            >
                              <option value="">Select from Torana Identity...</option>
                              {directoryUsers.map((user) => (
                                <option key={user.id} value={user.id}>
                                  {user.name} ({user.email})
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${dept.id}-hp-name`}
                            className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                          >
                            Principal name <span className="text-rose-500">*</span>
                          </label>
                          <Input
                            id={`${dept.id}-hp-name`}
                            value={dept.humanPrincipal.name}
                            onChange={(e) =>
                              updateDepartment(dept.id, (d) => ({
                                ...d,
                                humanPrincipal: {
                                  ...d.humanPrincipal,
                                  userId: undefined,
                                  name: e.target.value,
                                },
                              }))
                            }
                            placeholder="e.g., Priya Nair"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${dept.id}-hp-email`}
                            className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                          >
                            Email address <span className="text-rose-500">*</span>
                          </label>
                          <Input
                            id={`${dept.id}-hp-email`}
                            type="email"
                            value={dept.humanPrincipal.email}
                            onChange={(e) =>
                              updateDepartment(dept.id, (d) => ({
                                ...d,
                                humanPrincipal: {
                                  ...d.humanPrincipal,
                                  userId: undefined,
                                  email: e.target.value,
                                },
                              }))
                            }
                            placeholder="principal@company.com"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor={`${dept.id}-hp-role`}
                            className="block text-xs font-medium text-slate-700 dark:text-zinc-300"
                          >
                            Title / governance role
                          </label>
                          <Input
                            id={`${dept.id}-hp-role`}
                            value={dept.humanPrincipal.role}
                            onChange={(e) =>
                              updateDepartment(dept.id, (d) => ({
                                ...d,
                                humanPrincipal: {
                                  ...d.humanPrincipal,
                                  role: e.target.value,
                                },
                              }))
                            }
                            placeholder="e.g., VP, Operations"
                          />
                        </div>
                      </div>
                    </div>

                    {/* AI Agents */}
                    <div className="border-t border-[#E6ECF5] pt-5 dark:border-[#26262F]">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                          <Bot
                            className="h-4 w-4 text-[#0057FF] dark:text-zinc-300"
                            aria-hidden="true"
                          />
                          <span>AI Agents</span>
                          <span className="font-mono text-xs font-normal text-slate-500 tabular-nums dark:text-zinc-500">
                            ({dept.agents.length})
                          </span>
                        </h3>

                        <div className="flex flex-wrap items-center gap-2">
                          {directoryAgents.length > 0 && (
                            <select
                              aria-label="Attach existing AI agent"
                              value=""
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleAttachExistingAgent(dept.id, e.target.value);
                                }
                              }}
                              className={`${SELECT_CLASS} h-8 w-auto min-w-[200px] text-xs`}
                            >
                              <option value="">Attach existing agent...</option>
                              {directoryAgents.map((agent) => (
                                <option key={agent.id} value={agent.id}>
                                  {agent.name} ({agent.clientId})
                                </option>
                              ))}
                            </select>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateDepartment(dept.id, (d) => ({
                                ...d,
                                agents: [...d.agents, createEmptyAgent()],
                              }))
                            }
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Add Agent</span>
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        {dept.agents.map((agent, agentIndex) => (
                          <div
                            key={agent.id}
                            className="grid grid-cols-1 gap-3 rounded-lg bg-[#F5F8FC] p-3 md:grid-cols-[1.2fr_1.2fr_1fr_1.2fr_auto] md:items-end dark:bg-[#141418]"
                          >
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                                Agent name {agentIndex === 0 && <span className="text-rose-500">*</span>}
                              </label>
                              <Input
                                value={agent.name}
                                onChange={(e) =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    agents: d.agents.map((a) =>
                                      a.id === agent.id ? { ...a, name: e.target.value } : a
                                    ),
                                  }))
                                }
                                placeholder="e.g., FNOL Triage Agent"
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                                Client ID
                              </label>
                              <Input
                                value={agent.clientId}
                                onChange={(e) =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    agents: d.agents.map((a) =>
                                      a.id === agent.id ? { ...a, clientId: e.target.value } : a
                                    ),
                                  }))
                                }
                                placeholder="torana-agent-triage"
                                className="h-8 font-mono text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                                Role
                              </label>
                              <Input
                                value={agent.role}
                                onChange={(e) =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    agents: d.agents.map((a) =>
                                      a.id === agent.id ? { ...a, role: e.target.value } : a
                                    ),
                                  }))
                                }
                                placeholder="Classifier / Analyst"
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                                Runtime / auth profile
                              </label>
                              <Input
                                value={agent.modelOrRuntime}
                                onChange={(e) =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    agents: d.agents.map((a) =>
                                      a.id === agent.id
                                        ? { ...a, modelOrRuntime: e.target.value }
                                        : a
                                    ),
                                  }))
                                }
                                placeholder="OAuth2 Client Credentials"
                                className="h-8 text-xs"
                              />
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label="Remove agent"
                              disabled={dept.agents.length <= 1}
                              onClick={() =>
                                updateDepartment(dept.id, (d) => ({
                                  ...d,
                                  agents: d.agents.filter((a) => a.id !== agent.id),
                                }))
                              }
                              className="h-8 w-8 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Backends */}
                    <div className="border-t border-[#E6ECF5] pt-5 dark:border-[#26262F]">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                          <Server
                            className="h-4 w-4 text-[#0057FF] dark:text-zinc-300"
                            aria-hidden="true"
                          />
                          <span>Backends</span>
                          <span className="font-mono text-xs font-normal text-slate-500 tabular-nums dark:text-zinc-500">
                            ({dept.backends.length})
                          </span>
                        </h3>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            updateDepartment(dept.id, (d) => ({
                              ...d,
                              backends: [...d.backends, createEmptyBackend()],
                            }))
                          }
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Backend</span>
                        </Button>
                      </div>

                      <div className="space-y-2.5">
                        {dept.backends.map((backend, backendIndex) => (
                          <div
                            key={backend.id}
                            className="grid grid-cols-1 gap-3 rounded-lg bg-[#F5F8FC] p-3 lg:grid-cols-[1.1fr_0.85fr_1.4fr_0.8fr_auto] lg:items-end dark:bg-[#141418]"
                          >
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                                Backend name{' '}
                                {backendIndex === 0 && <span className="text-rose-500">*</span>}
                              </label>
                              <Input
                                value={backend.name}
                                onChange={(e) =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    backends: d.backends.map((b) =>
                                      b.id === backend.id ? { ...b, name: e.target.value } : b
                                    ),
                                  }))
                                }
                                placeholder="e.g., Claims Core API"
                                className="h-8 text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                                Type
                              </label>
                              <select
                                value={backend.type}
                                onChange={(e) =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    backends: d.backends.map((b) =>
                                      b.id === backend.id
                                        ? { ...b, type: e.target.value as ForgeBackendType }
                                        : b
                                    ),
                                  }))
                                }
                                className={`${SELECT_CLASS} h-8 text-xs`}
                              >
                                {BACKEND_TYPES.map((type) => (
                                  <option key={type} value={type}>
                                    {type}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                                Base URL / endpoint{' '}
                                {backendIndex === 0 && <span className="text-rose-500">*</span>}
                              </label>
                              <Input
                                value={backend.baseUrl}
                                onChange={(e) =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    backends: d.backends.map((b) =>
                                      b.id === backend.id ? { ...b, baseUrl: e.target.value } : b
                                    ),
                                  }))
                                }
                                placeholder="https://service.internal/api/v1"
                                className="h-8 font-mono text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="block text-[11px] font-medium text-slate-600 dark:text-zinc-400">
                                Auth mode
                              </label>
                              <select
                                value={backend.authMode}
                                onChange={(e) =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    backends: d.backends.map((b) =>
                                      b.id === backend.id
                                        ? {
                                            ...b,
                                            authMode: e.target.value as ForgeBackendAuthMode,
                                          }
                                        : b
                                    ),
                                  }))
                                }
                                className={`${SELECT_CLASS} h-8 text-xs`}
                              >
                                {BACKEND_AUTH_MODES.map((mode) => (
                                  <option key={mode} value={mode}>
                                    {mode}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => handleGenerateSingleBackend(dept.id, backend.id)}
                                className="h-8 whitespace-nowrap px-2.5 text-xs"
                              >
                                <ServerCog className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Generate Backend</span>
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Remove backend"
                                disabled={dept.backends.length <= 1}
                                onClick={() =>
                                  updateDepartment(dept.id, (d) => ({
                                    ...d,
                                    backends: d.backends.filter((b) => b.id !== backend.id),
                                  }))
                                }
                                className="h-8 w-8 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Generated Backend Scaffold Preview */}
      {generatedNotice && (
        <section className="torana-card overflow-hidden rounded-xl border border-[#D2DCEB] bg-white dark:border-[#30303B] dark:bg-[#18181D]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE5F2] px-5 py-3 dark:border-[#282832]">
            <div className="flex items-center gap-2 text-sm">
              <ServerCog className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
              <span className="font-semibold text-slate-900 dark:text-white">
                Backend scaffold generated
              </span>
              <span className="text-xs text-slate-500 dark:text-zinc-400">
                {generatedNotice.count > 0
                  ? `Added ${generatedNotice.count} backend service${generatedNotice.count === 1 ? '' : 's'} across your departments.`
                  : 'All departments already include matching generated backend endpoints.'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void handleCopyGeneratedYaml()}
                className="h-7 px-2.5 text-xs"
              >
                {copiedYaml ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedYaml ? 'Copied' : 'Copy YAML'}</span>
              </Button>
              <button
                type="button"
                onClick={() => setGeneratedNotice(null)}
                aria-label="Close generated backend preview"
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-[#24242C] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <pre className="overflow-x-auto bg-[#0B1222] p-4 font-mono text-xs leading-relaxed text-slate-200 dark:bg-[#141418]">
            {generatedNotice.yaml}
          </pre>
        </section>
      )}

      {/* Form Footer */}
      <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#D2DCEB] pt-5 sm:flex-row sm:items-center dark:border-[#282832]">
        <p className="text-xs text-slate-500 dark:text-zinc-500">
          Projects are stored locally as a frontend placeholder until connected to{' '}
          <code className="font-mono text-slate-700 dark:text-zinc-300">
            /api/v1/forge/projects
          </code>
          .
        </p>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={handleGenerateBackend}
          >
            <ServerCog className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Generate Backend</span>
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={() => validateAndSubmit('DRAFT')}
          >
            Save as Draft
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : initialProject
                ? 'Save Changes'
                : 'Create Project'}
          </Button>
        </div>
      </div>

      <ConfirmActionDialog
        open={pendingOverwrite !== null}
        onOpenChange={(open) => {
          if (!open) setPendingOverwrite(null);
        }}
        title="Overwrite existing Base URL / endpoint?"
        description={
          pendingOverwrite?.mode === 'single'
            ? `Generating the backend for "${pendingOverwrite.backendName}" will overwrite its existing Base URL / endpoint. Do you want to continue?`
            : pendingOverwrite
              ? `${pendingOverwrite.count} backend${pendingOverwrite.count === 1 ? ' already has' : 's already have'} a Base URL / endpoint configured. Generating backend scaffolds will overwrite them. Do you want to continue?`
              : ''
        }
        details={
          pendingOverwrite?.mode === 'single'
            ? [
                { label: 'Current URL', value: pendingOverwrite.currentUrl },
                { label: 'Generated URL', value: pendingOverwrite.nextUrl },
              ]
            : pendingOverwrite
              ? [
                  { label: 'Affected backends', value: String(pendingOverwrite.count) },
                  { label: 'Example current URL', value: pendingOverwrite.sampleCurrentUrl },
                  { label: 'Example generated URL', value: pendingOverwrite.sampleNextUrl },
                ]
              : []
        }
        confirmLabel="Yes, overwrite"
        onConfirm={() => {
          if (!pendingOverwrite) return;
          if (pendingOverwrite.mode === 'single') {
            applySingleBackendGeneration(pendingOverwrite.deptId, pendingOverwrite.backendId);
          } else {
            applyAllBackendsGeneration(true);
          }
          setPendingOverwrite(null);
        }}
      />
    </form>
  );
}
