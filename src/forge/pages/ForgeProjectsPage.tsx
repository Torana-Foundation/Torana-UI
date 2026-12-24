import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bot,
  Building2,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Server,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { CreateProjectForm } from '@/src/forge/components/CreateProjectForm';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import {
  useCreateForgeProject,
  useDeleteForgeProject,
  useForgeProjects,
  useUpdateForgeProject,
} from '@/src/forge/hooks/useForge';
import type {
  CreateForgeProjectPayload,
  ForgeProject,
  ForgeProjectStatus,
} from '@/src/forge/types/forge';

type ForgeView = 'list' | 'create' | 'edit';

export function ForgeProjectsPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const { data: projects = [], isLoading } = useForgeProjects();
  const createMutation = useCreateForgeProject();
  const updateMutation = useUpdateForgeProject();
  const deleteMutation = useDeleteForgeProject();

  const [view, setView] = useState<ForgeView>(() =>
    pathname === '/forge/projects/new' ? 'create' : 'list'
  );
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [editingProject, setEditingProject] = useState<ForgeProject | null>(null);

  useEffect(() => {
    if (pathname === '/forge/projects/new') {
      setEditingProject(null);
      setView('create');
    } else if (pathname === '/forge' && view === 'create') {
      setView('list');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  const [search, setSearch] = useState('');
  const [envFilter, setEnvFilter] = useState<'ALL' | 'Development' | 'Staging' | 'Production'>(
    'ALL'
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchesEnv = envFilter === 'ALL' || p.environment === envFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.departments.some(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.humanPrincipal.name.toLowerCase().includes(q) ||
            d.agents.some((a) => a.name.toLowerCase().includes(q)) ||
            d.backends.some((b) => b.name.toLowerCase().includes(q))
        );
      return matchesEnv && matchesQuery;
    });
  }, [projects, search, envFilter]);

  const activeProject = useMemo(() => {
    if (selectedProjectId) {
      const found = filteredProjects.find((p) => p.id === selectedProjectId);
      if (found) return found;
    }
    return filteredProjects[0] ?? null;
  }, [filteredProjects, selectedProjectId]);

  const totals = useMemo(() => {
    const departments = projects.reduce((sum, p) => sum + p.departments.length, 0);
    const agents = projects.reduce(
      (sum, p) => sum + p.departments.reduce((ds, d) => ds + d.agents.length, 0),
      0
    );
    const backends = projects.reduce(
      (sum, p) => sum + p.departments.reduce((ds, d) => ds + d.backends.length, 0),
      0
    );
    return {
      projects: projects.length,
      departments,
      agents,
      backends,
    };
  }, [projects]);

  const handleSubmit = async (payload: CreateForgeProjectPayload, mode: ForgeProjectStatus) => {
    setBanner(null);
    if (view === 'edit' && editingProject) {
      const updated = await updateMutation.mutateAsync({ ...payload, id: editingProject.id });
      setSelectedProjectId(updated.id);
      setEditingProject(null);
      setView('list');
      if (pathname !== '/forge') navigate('/forge');
      setBanner(
        `Project "${updated.name}" updated (${mode === 'DRAFT' ? 'saved as draft' : 'active'}).`
      );
      return;
    }

    const created = await createMutation.mutateAsync(payload);
    setSelectedProjectId(created.id);
    setView('list');
    if (pathname !== '/forge') navigate('/forge');
    setBanner(
      `Project "${created.name}" created with ${created.departments.length} department${created.departments.length === 1 ? '' : 's'} (${mode === 'DRAFT' ? 'draft' : 'active'}).`
    );
  };

  const handleDelete = async (project: ForgeProject) => {
    await deleteMutation.mutateAsync(project.id);
    setConfirmDeleteId(null);
    if (selectedProjectId === project.id) {
      setSelectedProjectId(null);
    }
    setBanner(`Project "${project.name}" deleted.`);
  };

  return (
    <div className="w-full space-y-6">
      {/* Page Heading + Right-side Action */}
      <div className="flex flex-col gap-4 border-b border-[#D2DCEB] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-[#282832]">
        <div>
          <h1 className="font-display text-[clamp(1.45rem,1.9vw,1.95rem)] font-semibold tracking-tight text-slate-900 dark:text-white">
            {view === 'create'
              ? 'Create Project'
              : view === 'edit'
                ? `Edit ${editingProject?.name ?? 'Project'}`
                : 'All Projects'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-zinc-400">
            {view === 'list'
              ? 'Organize multi-department projects with assigned Human Principals, AI agents, and backend services.'
              : 'Configure a project with multiple departments. Each department owns a Human Principal, AI agents, and multiple backend services.'}
          </p>
        </div>

        {view === 'list' && (
          <div className="flex shrink-0 items-center gap-2.5">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingProject(null);
                setView('create');
                navigate('/forge/projects/new');
              }}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create Project</span>
            </Button>
          </div>
        )}
      </div>

      {/* Summary KPI Bar */}
      <div className="grid grid-cols-2 divide-x divide-[#DCE5F2] overflow-hidden rounded-xl border border-[#D2DCEB] bg-white sm:grid-cols-4 dark:divide-[#282832] dark:border-[#282832] dark:bg-[#18181D]">
          {[
            { label: 'Projects', value: totals.projects },
            { label: 'Departments', value: totals.departments },
            { label: 'AI Agents', value: totals.agents },
            { label: 'Backends', value: totals.backends },
          ].map((stat) => (
            <div key={stat.label} className="px-5 py-3.5">
              <div className="text-xs text-slate-500 dark:text-zinc-400">{stat.label}</div>
              <div className="mt-0.5 font-display text-xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {banner && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
            <span>{banner}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-xs font-medium underline underline-offset-2"
            >
              Dismiss
            </button>
          </div>
        )}

        {view === 'create' || view === 'edit' ? (
          <CreateProjectForm
            key={editingProject?.id ?? 'new'}
            initialProject={view === 'edit' ? editingProject : null}
            isSubmitting={createMutation.isPending || updateMutation.isPending}
            onCancel={() => {
              setEditingProject(null);
              setView('list');
              if (pathname !== '/forge') navigate('/forge');
            }}
            onSubmit={(payload, mode) => void handleSubmit(payload, mode)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[360px_1fr]">
            {/* Project Directory Column */}
            <aside className="torana-card flex flex-col overflow-hidden rounded-xl border border-[#D2DCEB] bg-white dark:border-[#282832] dark:bg-[#18181D]">
              <div className="space-y-3 border-b border-[#DCE5F2] p-4 dark:border-[#282832]">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400 dark:text-zinc-500"
                    aria-hidden="true"
                  />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search projects, departments, agents..."
                    className="pl-8 text-xs"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {(['ALL', 'Production', 'Staging', 'Development'] as const).map((env) => (
                    <button
                      key={env}
                      type="button"
                      onClick={() => setEnvFilter(env)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                        envFilter === env
                          ? 'bg-[#0057FF] text-white dark:bg-white dark:text-zinc-950'
                          : 'bg-[#EEF3FA] text-slate-600 hover:text-slate-900 dark:bg-[#202027] dark:text-zinc-400 dark:hover:text-white'
                      }`}
                    >
                      {env === 'ALL' ? 'All' : env}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[#E6ECF5] dark:divide-[#26262F]">
                {isLoading ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-zinc-500">
                    Loading projects...
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="space-y-3 p-6 text-center">
                    <p className="text-xs text-slate-500 dark:text-zinc-400">
                      No matching projects found.
                    </p>
                    <Button
                      size="sm"
                      onClick={() => {
                        setEditingProject(null);
                        setView('create');
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Create Project</span>
                    </Button>
                  </div>
                ) : (
                  filteredProjects.map((project) => {
                    const isSelected = activeProject?.id === project.id;
                    const agentCount = project.departments.reduce(
                      (s, d) => s + d.agents.length,
                      0
                    );
                    const backendCount = project.departments.reduce(
                      (s, d) => s + d.backends.length,
                      0
                    );
                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setSelectedProjectId(project.id);
                        }}
                        className={`w-full px-4 py-3.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-[#EEF4FE] dark:bg-[#202027]'
                            : 'hover:bg-[#F6F9FD] dark:hover:bg-[#1C1C22]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                            {project.name}
                          </span>
                          <StatusIndicator status={project.status === 'ACTIVE' ? 'ACTIVE' : 'DRAFT'} />
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-zinc-500">
                          {project.slug} · {project.environment}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-600 tabular-nums dark:text-zinc-400">
                          <span>{project.departments.length} depts</span>
                          <span>{agentCount} agents</span>
                          <span>{backendCount} backends</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Selected Project Detail */}
            <section className="torana-card overflow-hidden rounded-xl border border-[#D2DCEB] bg-white dark:border-[#282832] dark:bg-[#18181D]">
              {!activeProject ? (
                <div className="flex min-h-[340px] flex-col items-center justify-center p-8 text-center">
                  <FolderKanban
                    className="h-9 w-9 text-slate-300 dark:text-zinc-700"
                    aria-hidden="true"
                  />
                  <h2 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
                    No project selected
                  </h2>
                  <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-zinc-400">
                    Choose a project from the list or create a new multi-department project in
                    Torana Forge.
                  </p>
                  <Button
                    className="mt-4"
                    size="sm"
                    onClick={() => {
                      setEditingProject(null);
                      setView('create');
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Create Project</span>
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-4 border-b border-[#DCE5F2] px-6 py-5 sm:flex-row sm:items-start sm:justify-between dark:border-[#282832]">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                          {activeProject.name}
                        </h2>
                        <StatusIndicator
                          status={activeProject.status === 'ACTIVE' ? 'ACTIVE' : 'DRAFT'}
                        />
                      </div>
                      <p className="mt-1 font-mono text-xs text-slate-500 dark:text-zinc-500">
                        {activeProject.slug} · {activeProject.environment}
                      </p>
                      {activeProject.description && (
                        <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-zinc-300">
                          {activeProject.description}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingProject(activeProject);
                          setView('edit');
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setConfirmDeleteId(
                            confirmDeleteId === activeProject.id ? null : activeProject.id
                          )
                        }
                        className="text-rose-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:border-rose-900/70 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </div>

                  {confirmDeleteId === activeProject.id && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-200 bg-rose-50 px-6 py-3 text-sm text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/35 dark:text-rose-200">
                      <span>
                        Delete <strong>{activeProject.name}</strong> and all{' '}
                        {activeProject.departments.length} departments?
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          disabled={deleteMutation.isPending}
                          onClick={() => void handleDelete(activeProject)}
                          className="bg-rose-600 text-white shadow-none hover:bg-rose-700 dark:bg-rose-600 dark:text-white dark:hover:bg-rose-500"
                        >
                          Confirm Delete
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Departments List */}
                  <div className="divide-y divide-[#DCE5F2] dark:divide-[#282832]">
                    {activeProject.departments.map((dept) => (
                      <div key={dept.id} className="space-y-5 px-6 py-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Building2
                              className="h-4 w-4 text-[#0057FF] dark:text-zinc-300"
                              aria-hidden="true"
                            />
                            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                              {dept.name}
                            </h3>
                            <span className="font-mono text-xs text-slate-500 dark:text-zinc-500">
                              {dept.code}
                            </span>
                          </div>
                          {dept.description && (
                            <p className="text-xs text-slate-500 dark:text-zinc-400">
                              {dept.description}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                          {/* Human Principal */}
                          <div>
                            <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400">
                              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Human Principal</span>
                            </h4>
                            <div className="border-t border-[#E6ECF5] pt-2.5 dark:border-[#26262F]">
                              <div className="text-sm font-medium text-slate-900 dark:text-white">
                                {dept.humanPrincipal.name || 'Unassigned'}
                              </div>
                              <div className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">
                                {dept.humanPrincipal.role}
                              </div>
                              {dept.humanPrincipal.email && (
                                <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-zinc-500">
                                  {dept.humanPrincipal.email}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* AI Agents */}
                          <div>
                            <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400">
                              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>AI Agents ({dept.agents.length})</span>
                            </h4>
                            <ul className="divide-y divide-[#E6ECF5] border-t border-[#E6ECF5] dark:divide-[#26262F] dark:border-[#26262F]">
                              {dept.agents.length === 0 ? (
                                <li className="py-2 text-xs text-slate-500 dark:text-zinc-500">
                                  No AI agents assigned.
                                </li>
                              ) : (
                                dept.agents.map((agent) => (
                                  <li key={agent.id} className="py-2.5">
                                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                                      {agent.name}
                                    </div>
                                    <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-zinc-500">
                                      {agent.clientId}
                                    </div>
                                    <div className="mt-0.5 text-xs text-slate-600 dark:text-zinc-400">
                                      {agent.role} · {agent.modelOrRuntime}
                                    </div>
                                  </li>
                                ))
                              )}
                            </ul>
                          </div>

                          {/* Backends */}
                          <div>
                            <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400">
                              <Server className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Backends ({dept.backends.length})</span>
                            </h4>
                            <ul className="divide-y divide-[#E6ECF5] border-t border-[#E6ECF5] dark:divide-[#26262F] dark:border-[#26262F]">
                              {dept.backends.length === 0 ? (
                                <li className="py-2 text-xs text-slate-500 dark:text-zinc-500">
                                  No backends configured.
                                </li>
                              ) : (
                                dept.backends.map((backend) => (
                                  <li key={backend.id} className="py-2.5">
                                    <div className="flex items-baseline justify-between gap-2">
                                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                                        {backend.name}
                                      </span>
                                      <span className="font-mono text-[11px] text-slate-500 dark:text-zinc-400">
                                        {backend.type} · {backend.authMode}
                                      </span>
                                    </div>
                                    <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-zinc-500">
                                      {backend.baseUrl}
                                    </div>
                                  </li>
                                ))
                              )}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          </div>
        )}
    </div>
  );
}
