import React from 'react';
import { VerificationLevel, ApplicationStage, RemotePolicy } from '@/types';
import { CheckCircle2, AlertCircle, ShieldCheck, Sparkles } from 'lucide-react';

interface VerificationBadgeProps {
  level: VerificationLevel;
  confidence?: number;
  showIcon?: boolean;
}

export function VerificationBadge({
  level,
  confidence,
  showIcon = true,
}: VerificationBadgeProps) {
  if (level === 'Independently Verified') {
    return (
      <span className="relative overflow-hidden inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-cyan-500/10 text-accent-cyan border border-cyan-500/25">
        {showIcon && <ShieldCheck className="w-3 h-3 text-accent-cyan" />}
        <span>Independently Verified</span>
      </span>
    );
  }

  if (level === 'Portfolio-Supported') {
    return (
      <span className="relative overflow-hidden inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/25">
        {showIcon && <CheckCircle2 className="w-3 h-3 text-accent-cyan" />}
        <span>Verified</span>
        {confidence !== undefined && (
          <span className="font-mono text-[10px] text-accent-cyan font-semibold tabular-nums">
            {Math.round(confidence * 100)}%
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-elevated text-ink-secondary border border-hairline">
      {showIcon && <AlertCircle className="w-3 h-3 text-ink-muted" />}
      <span>Self-Reported</span>
    </span>
  );
}

export function StageBadge({ stage }: { stage: ApplicationStage }) {
  const styles: Record<ApplicationStage, string> = {
    Matched: 'bg-elevated text-ink-secondary border-hairline',
    Applied: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25',
    Assessment: 'bg-cyan-500/10 text-accent-cyan border-cyan-500/25',
    Interview: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    Offer: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 font-semibold',
    Rejected: 'bg-rose-500/10 text-rose-400 border-rose-500/25',
    Withdrawn: 'bg-elevated text-ink-muted border-hairline',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-lg font-mono text-[11px] font-medium border ${
        styles[stage] || styles.Applied
      }`}
    >
      {stage === 'Offer' && <Sparkles className="w-3 h-3 mr-1 text-emerald-400" />}
      {stage}
    </span>
  );
}

export function RemoteBadge({ policy }: { policy: RemotePolicy }) {
  const map: Record<RemotePolicy, { label: string; class: string }> = {
    remote: {
      label: 'Global Remote',
      class: 'bg-cyan-500/10 text-accent-cyan border-cyan-500/25',
    },
    hybrid: {
      label: 'Hybrid',
      class: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25',
    },
    onsite: {
      label: 'Onsite',
      class: 'bg-elevated text-ink-secondary border-hairline',
    },
  };

  const item = map[policy] || map.remote;
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono text-[10px] uppercase tracking-wider font-medium border ${item.class}`}
    >
      {item.label}
    </span>
  );
}
