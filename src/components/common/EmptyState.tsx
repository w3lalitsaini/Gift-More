import { LucideIcon } from 'lucide-react';
import * as React from 'react';
import { cn } from '@/utils/cn';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-sand-border bg-ivory px-6 py-12 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sand text-rose-dark">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-espresso">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-cocoa">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
