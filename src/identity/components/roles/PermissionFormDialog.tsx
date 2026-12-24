import { useEffect, useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertCircle, Check, Loader2, Plus, X } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { useCreatePermission, useSaveRole } from '@/src/identity/hooks/useRoles';
import type { Role } from '@/src/identity/types/iam';

interface PermissionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roles: Role[];
  onSaved?: (selectedRoleId?: string) => void;
}

export function PermissionFormDialog({
  open,
  onOpenChange,
  roles,
  onSaved,
}: PermissionFormDialogProps) {
  const createPermissionMutation = useCreatePermission();
  const saveRoleMutation = useSaveRole();

  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Custom');
  const [description, setDescription] = useState('');
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);

  // Inline new role creation state
  const [showNewRoleForm, setShowNewRoleForm] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDescription, setNewRoleDescription] = useState('');
  const [inlineRoleError, setInlineRoleError] = useState<string | null>(null);
  const [inlineRoleCreatedNotice, setInlineRoleCreatedNotice] = useState<string | null>(null);

  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setKey('');
      setName('');
      setCategory('Custom');
      setDescription('');
      setSelectedRoleIds([]);
      setShowNewRoleForm(false);
      setNewRoleName('');
      setNewRoleDescription('');
      setInlineRoleError(null);
      setInlineRoleCreatedNotice(null);
      setValidationError(null);
      createPermissionMutation.reset();
      saveRoleMutation.reset();
    }
  }, [open]);

  const isPending = createPermissionMutation.isPending || saveRoleMutation.isPending;

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const handleCreateInlineRole = async (): Promise<Role | null> => {
    setInlineRoleError(null);
    setInlineRoleCreatedNotice(null);

    if (!newRoleName.trim()) {
      setInlineRoleError('Enter a role name.');
      return null;
    }

    if (!newRoleDescription.trim()) {
      setInlineRoleError('Enter a short description for the new role.');
      return null;
    }

    try {
      const createdRole = await saveRoleMutation.mutateAsync({
        name: newRoleName.trim(),
        description: newRoleDescription.trim(),
        permissionIds: [],
      });
      setSelectedRoleIds((prev) => Array.from(new Set([...prev, createdRole.id])));
      setNewRoleName('');
      setNewRoleDescription('');
      setShowNewRoleForm(false);
      setInlineRoleCreatedNotice(`Created role "${createdRole.name}" and selected it.`);
      return createdRole;
    } catch (err) {
      setInlineRoleError(err instanceof Error ? err.message : 'Unable to create role.');
      return null;
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    const normalizedKey = key.trim().toLowerCase();
    if (!normalizedKey || !/^[a-z0-9_.:-]+$/.test(normalizedKey)) {
      setValidationError('Enter a valid permission key (e.g. billing:read or tokens:introspect).');
      return;
    }

    if (!name.trim()) {
      setValidationError('Enter a permission display name.');
      return;
    }

    if (!description.trim()) {
      setValidationError('Enter a description explaining what this permission grants.');
      return;
    }

    let roleIdsToAssociate = [...selectedRoleIds];
    let pendingCreatedRole: Role | null = null;

    if (showNewRoleForm && (newRoleName.trim() || newRoleDescription.trim())) {
      pendingCreatedRole = await handleCreateInlineRole();
      if (!pendingCreatedRole) {
        return;
      }
      roleIdsToAssociate = Array.from(new Set([...roleIdsToAssociate, pendingCreatedRole.id]));
    }

    try {
      const createdPermission = await createPermissionMutation.mutateAsync({
        key: normalizedKey,
        name: name.trim(),
        category: category.trim() || 'Custom',
        description: description.trim(),
      });

      const rolesById = new Map(roles.map((r) => [r.id, r]));
      if (pendingCreatedRole) {
        rolesById.set(pendingCreatedRole.id, pendingCreatedRole);
      }

      for (const roleId of roleIdsToAssociate) {
        const targetRole = rolesById.get(roleId);
        if (!targetRole) continue;
        await saveRoleMutation.mutateAsync({
          id: targetRole.id,
          name: targetRole.name,
          description: targetRole.description,
          permissionIds: Array.from(new Set([...targetRole.permissionIds, createdPermission.id])),
        });
      }

      onSaved?.(roleIdsToAssociate[0]);
      onOpenChange(false);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to define permission.');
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
                Define permission
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                Register a fine-grained scope or action key and optionally associate it with existing or new roles.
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
              <label htmlFor="perm-key" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Permission key
              </label>
              <Input
                id="perm-key"
                type="text"
                placeholder="tokens:introspect"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                disabled={isPending}
                className="h-10 font-mono text-xs"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="perm-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Display name
                </label>
                <Input
                  id="perm-name"
                  type="text"
                  placeholder="Introspect tokens"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isPending}
                  className="h-10"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="perm-cat" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Category
                </label>
                <Input
                  id="perm-cat"
                  type="text"
                  placeholder="Tokens"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  disabled={isPending}
                  className="h-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="perm-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Description
              </label>
              <Input
                id="perm-desc"
                type="text"
                placeholder="Allows calling RFC 7662 token introspection endpoints."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isPending}
                className="h-10"
              />
            </div>

            {/* Associate with existing roles + Create new role */}
            <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-[#282832]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Associate with roles <span className="font-normal text-slate-400">(optional)</span>
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {selectedRoleIds.length} role{selectedRoleIds.length === 1 ? '' : 's'} selected
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => {
                    setInlineRoleError(null);
                    setShowNewRoleForm((prev) => !prev);
                  }}
                  className="h-8 px-2.5 text-xs whitespace-nowrap"
                >
                  {showNewRoleForm ? (
                    <>
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Close new role</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>New role</span>
                    </>
                  )}
                </Button>
              </div>

              {inlineRoleCreatedNotice && (
                <div className="flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>{inlineRoleCreatedNotice}</span>
                </div>
              )}

              {showNewRoleForm && (
                <div className="space-y-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-[#30303B] dark:bg-[#141418]">
                  <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    Create a new role
                  </div>

                  {inlineRoleError && (
                    <div
                      role="alert"
                      className="flex items-start gap-1.5 rounded border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{inlineRoleError}</span>
                    </div>
                  )}

                  <Input
                    type="text"
                    aria-label="New role name"
                    placeholder="Role name (e.g. Token Auditor)"
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    disabled={isPending}
                    className="h-9 text-xs"
                  />
                  <Input
                    type="text"
                    aria-label="New role description"
                    placeholder="Role description"
                    value={newRoleDescription}
                    onChange={(e) => setNewRoleDescription(e.target.value)}
                    disabled={isPending}
                    className="h-9 text-xs"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => {
                        setShowNewRoleForm(false);
                        setInlineRoleError(null);
                      }}
                      className="h-8 px-2.5 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isPending}
                      onClick={() => void handleCreateInlineRole()}
                      className="h-8 px-3 text-xs whitespace-nowrap"
                    >
                      {saveRoleMutation.isPending ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          <span>Creating...</span>
                        </>
                      ) : (
                        <span>Create &amp; select role</span>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-[#30303B] dark:bg-[#141418]">
                {roles.length === 0 ? (
                  <p className="px-2 py-1.5 text-xs text-slate-500 dark:text-slate-400">
                    No existing roles yet. Create one above.
                  </p>
                ) : (
                  roles.map((role) => (
                    <label
                      key={role.id}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-xs hover:bg-slate-200/60 dark:hover:bg-[#24242C]"
                    >
                      <span className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                        <input
                          type="checkbox"
                          checked={selectedRoleIds.includes(role.id)}
                          onChange={() => toggleRole(role.id)}
                          disabled={isPending}
                          className="h-3.5 w-3.5 rounded accent-[#0057FF] dark:accent-zinc-200"
                        />
                        <span>{role.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                        {role.permissionIds.length} perms
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-[#282832]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Create permission</span>
                )}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
