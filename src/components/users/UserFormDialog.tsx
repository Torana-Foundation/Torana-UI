import { useEffect, useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { useCreateUser, useUpdateUser } from '@/src/hooks/useUsers';
import type { IamUser, Role } from '@/src/types/iam';
import type { Organization } from '@/src/types/organization';

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingUser: IamUser | null;
  organizations: Organization[];
  roles: Role[];
}

export function UserFormDialog({
  open,
  onOpenChange,
  editingUser,
  organizations,
  roles,
}: UserFormDialogProps) {
  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const isEditing = Boolean(editingUser);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedOrgIds, setSelectedOrgIds] = useState<string[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (editingUser) {
        setName(editingUser.name);
        setEmail(editingUser.email);
        setPassword('');
        setSelectedOrgIds(editingUser.organizationIds);
        setSelectedRoleIds(editingUser.roleIds);
      } else {
        setName('');
        setEmail('');
        setPassword('');
        setSelectedOrgIds(organizations[0] ? [organizations[0].id] : []);
        setSelectedRoleIds(roles[0] ? [roles[roles.length - 1].id] : []);
      }
      setValidationError(null);
      createMutation.reset();
      updateMutation.reset();
    }
  }, [open, editingUser, organizations, roles]);

  const toggleOrg = (orgId: string) => {
    setSelectedOrgIds((prev) =>
      prev.includes(orgId) ? prev.filter((id) => id !== orgId) : [...prev, orgId]
    );
  };

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError('Enter the user full name.');
      return;
    }

    if (!isEditing) {
      const trimmedEmail = email.trim().toLowerCase();
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        setValidationError('Enter a valid email address.');
        return;
      }
      if (password.length < 8) {
        setValidationError('Initial password must be at least 8 characters.');
        return;
      }
    }

    if (selectedOrgIds.length === 0) {
      setValidationError('Assign the user to at least one organization.');
      return;
    }

    try {
      if (editingUser) {
        await updateMutation.mutateAsync({
          id: editingUser.id,
          name: name.trim(),
          organizationIds: selectedOrgIds,
          roleIds: selectedRoleIds,
        });
      } else {
        await createMutation.mutateAsync({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          organizationIds: selectedOrgIds,
          roleIds: selectedRoleIds,
        });
      }
      onOpenChange(false);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to save user.');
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
                {isEditing ? 'Manage user' : 'Create local user'}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                {isEditing
                  ? 'Update profile, organization memberships, and assigned RBAC roles.'
                  : 'Provision a new local human identity and assign access.'}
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
              <label htmlFor="usr-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Full name
              </label>
              <Input
                id="usr-name"
                type="text"
                placeholder="Jordan Blake"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isPending}
                className="h-10"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="usr-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Email address
              </label>
              <Input
                id="usr-email"
                type="email"
                placeholder="j.blake@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isPending || isEditing}
                className="h-10 font-mono text-xs"
              />
            </div>

            {!isEditing && (
              <div className="space-y-1.5">
                <label htmlFor="usr-password" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Initial password
                </label>
                <Input
                  id="usr-password"
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isPending}
                  className="h-10"
                />
              </div>
            )}

            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Assign organizations
              </span>
              <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-[#21365D] dark:bg-[#091428]">
                {organizations.map((org) => (
                  <label
                    key={org.id}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-xs hover:bg-slate-200/60 dark:hover:bg-[#112242]"
                  >
                    <span className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={selectedOrgIds.includes(org.id)}
                        onChange={() => toggleOrg(org.id)}
                        disabled={isPending}
                        className="h-3.5 w-3.5 rounded accent-[#0057FF]"
                      />
                      <span>{org.name}</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {org.domain}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Assign roles
              </span>
              <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-2.5 dark:border-[#21365D] dark:bg-[#091428]">
                {roles.map((role) => (
                  <label
                    key={role.id}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-xs hover:bg-slate-200/60 dark:hover:bg-[#112242]"
                  >
                    <span className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={selectedRoleIds.includes(role.id)}
                        onChange={() => toggleRole(role.id)}
                        disabled={isPending}
                        className="h-3.5 w-3.5 rounded accent-[#0057FF]"
                      />
                      <span>{role.name}</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      {role.permissionIds.length} perms
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-[#1E3052]">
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
                  <span>{isEditing ? 'Save changes' : 'Create user'}</span>
                )}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
