import * as React from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#CBD6E6] pb-5 sm:flex-row sm:items-end sm:justify-between dark:border-[#1E3052]">
      <div className="min-w-0">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 [text-wrap:balance] dark:text-white">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
