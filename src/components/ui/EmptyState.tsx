import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-surface rounded-panel border border-hairline p-10 text-center space-y-3 shadow-hairline">
      <div className="w-11 h-11 rounded-xl bg-elevated border border-hairline text-accent-cyan flex items-center justify-center mx-auto">
        <Icon className="w-5 h-5" />
      </div>
      <div className="space-y-1 max-w-sm mx-auto">
        <h3 className="text-sm font-semibold text-ink-primary tracking-tight">{title}</h3>
        <p className="text-xs text-ink-secondary leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
