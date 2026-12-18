import { useEffect, useMemo, useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { useSaveRole } from '@/src/hooks/useRoles';
import type { Permission, Role } from '@/src/types/iam';

interface RoleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingRole: Role | null;
  permissions: Permission[];
  onSaved?: (role: Role) => void;
}

export function RoleFormDialog({
  open,
  onOpenChange,
  editingRole,
  permissions,
  onSaved,
}: RoleFormDialogProps) {
  const saveRoleMutation = useSaveRole();
  const isEditing = Boolean(editingRole);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (editingRole) {
        setName(editingRole.name);
        setDescription(editingRole.description);
        setSelectedPermissionIds(editingRole.permissionIds);
      } else {
        setName('');
        setDescription('');
        setSelectedPermissionIds([]);
      }
      setValidationError(null);
      saveRoleMutation.reset();
    }
  }, [open, editingRole]);

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, Permission[]>();
    for (const perm of permissions) {
      const list = groups.get(perm.category) ?? [];
      list.push(perm);
      groups.set(perm.category, list);
    }
    return Array.from(groups.entries());
  }, [permissions]);

  const togglePermission = (permId: string) => {
    setSelectedPermissionIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError('Enter a role name.');
      return;
    }

    if (!description.trim()) {
      setValidationError('Enter a short description for this role.');
      return;
    }

    try {
      const saved = await saveRoleMutation.mutateAsync({
        id: editingRole?.id,
        name: name.trim(),
        description: description.trim(),
        permissionIds: selectedPermissionIds,
      });
      onSaved?.(saved);
      onOpenChange(false);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to save role.');
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#233A66] dark:bg-[#0D1B36] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                {isEditing ? 'Edit role' : 'Create role'}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                {isEditing
                  ? 'Update role metadata and mapped RBAC permissions.'
                  : 'Define a new RBAC role and select its granted permissions.'}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#162C54] dark:hover:text-white"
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
              <label htmlFor="role-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Role name
              </label>
              <Input
                id="role-name"
                type="text"
                placeholder="Organization Billing Admin"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={saveRoleMutation.isPending}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="role-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Description
              </label>
              <Input
                id="role-desc"
                type="text"
                placeholder="Read organizations and manage identity provider settings."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={saveRoleMutation.isPending}
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  Mapped permissions
                </span>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  {selectedPermissionIds.length} selected
                </span>
              </div>
              <div className="max-h-56 space-y-3 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-[#21365D] dark:bg-[#091428]">
                {groupedPermissions.map(([category, perms]) => (
                  <div key={category} className="space-y-1.5">
                    <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                      {category}
                    </p>
                    {perms.map((perm) => (
                      <label
                        key={perm.id}
                        className="flex cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-xs hover:bg-slate-200/60 dark:hover:bg-[#112242]"
                      >
                        <span className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                          <input
                            type="checkbox"
                            checked={selectedPermissionIds.includes(perm.id)}
                            onChange={() => togglePermission(perm.id)}
                            disabled={saveRoleMutation.isPending}
                            className="h-3.5 w-3.5 rounded accent-[#0057FF]"
                          />
                          <span>{perm.name}</span>
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {perm.key}
                        </span>
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-[#1E3052]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={saveRoleMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={saveRoleMutation.isPending}>
                {saveRoleMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>{isEditing ? 'Save changes' : 'Create role'}</span>
                )}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
