import { useMemo, useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Search, X } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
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
import { useConnectComponents } from '@/src/connect/hooks/useConnect';
import type { ConnectComponentCatalogItem } from '@/src/connect/types/connect';

export function ConnectComponentsPage() {
  const { data: components = [] } = useConnectComponents();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ConnectComponentCatalogItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return components;
    return components.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.camelArtifact.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [components, search]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Components"
        description="Catalog of approved Apache Camel integration components, default configs, and application usage."
      />

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search component or artifact..."
          aria-label="Search components"
          className="h-8 pl-8 text-xs"
        />
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead>Maven Artifact</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Protocol</TableHead>
                <TableHead>Used By</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((cmp) => (
                <TableRow key={cmp.id} onClick={() => setSelected(cmp)} className="cursor-pointer">
                  <TableCell className="font-medium text-slate-900 dark:text-white">{cmp.name}</TableCell>
                  <TableCell className="font-mono text-xs text-[#0057FF] dark:text-zinc-200">
                    {cmp.camelArtifact}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{cmp.version}</TableCell>
                  <TableCell className="text-xs">{cmp.category}</TableCell>
                  <TableCell className="font-mono text-xs">{cmp.protocol}</TableCell>
                  <TableCell className="font-mono text-xs tabular-nums">
                    {cmp.usedByApps.length} app(s)
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected(cmp);
                      }}
                    >
                      Inspect
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DialogPrimitive.Root open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
          <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#CFD9E8] bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
            {selected && (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
                  <div>
                    <DialogPrimitive.Title className="font-display text-lg font-semibold">
                      {selected.name}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="mt-0.5 font-mono text-xs text-[#0057FF] dark:text-zinc-200">
                      {selected.camelArtifact}:{selected.version}
                    </DialogPrimitive.Description>
                  </div>
                  <DialogPrimitive.Close aria-label="Close" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#24242C]">
                    <X className="h-4 w-4" />
                  </DialogPrimitive.Close>
                </div>

                <div className="mt-4 flex-1 space-y-5 overflow-y-auto text-xs">
                  <p className="leading-relaxed text-slate-700 dark:text-slate-200">{selected.description}</p>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">Default Configuration</div>
                    <dl className="mt-2 divide-y divide-[#DCE4F0] dark:divide-[#282832]">
                      {Object.entries(selected.defaultConfig).map(([k, v]) => (
                        <div key={k} className="flex justify-between py-2 font-mono">
                          <dt className="text-slate-500">{k}</dt>
                          <dd className="text-slate-900 dark:text-white">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">Usage Guidance</div>
                    <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-300">{selected.usageNotes}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">Connected Applications</div>
                    <ul className="mt-1.5 space-y-1 text-slate-700 dark:text-slate-300">
                      {selected.usedByApps.map((app) => (
                        <li key={app}>· {app}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
