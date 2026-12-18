import { useEffect, useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { useCreatePermission } from '@/src/hooks/useRoles';

interface PermissionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PermissionFormDialog({ open, onOpenChange }: PermissionFormDialogProps) {
  const createPermissionMutation = useCreatePermission();

  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Custom');
  const [description, setDescription] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setKey('');
      setName('');
      setCategory('Custom');
      setDescription('');
      setValidationError(null);
      createPermissionMutation.reset();
    }
  }, [open]);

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

    try {
      await createPermissionMutation.mutateAsync({
        key: normalizedKey,
        name: name.trim(),
        category: category.trim() || 'Custom',
        description: description.trim(),
      });
      onOpenChange(false);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to define permission.');
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#233A66] dark:bg-[#0D1B36] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                Define permission
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                Register a fine-grained scope or action key that can be mapped to RBAC roles.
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
              <label htmlFor="perm-key" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Permission key
              </label>
              <Input
                id="perm-key"
                type="text"
                placeholder="tokens:introspect"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                disabled={createPermissionMutation.isPending}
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
                  disabled={createPermissionMutation.isPending}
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
                  disabled={createPermissionMutation.isPending}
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
                disabled={createPermissionMutation.isPending}
                className="h-10"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-[#1E3052]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                disabled={createPermissionMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createPermissionMutation.isPending}>
                {createPermissionMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Creating...</span>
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
