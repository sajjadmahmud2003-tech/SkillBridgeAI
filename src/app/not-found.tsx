import Link from 'next/link';
import { ArrowLeft, Compass, ShieldCheck } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-base text-ink-primary flex items-center justify-center px-6 py-16 overflow-hidden">
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--ink-primary) 1px, transparent 1px), linear-gradient(to bottom, var(--ink-primary) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative z-10 max-w-lg w-full rounded-[16px] border border-hairline bg-surface p-8 md:p-10 shadow-2xl">
        <div className="flex items-center justify-between mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-elevated px-3 py-1">
            <ShieldCheck className="w-3.5 h-3.5 text-accent-primary" />
            <span className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
              Route Not Verified
            </span>
          </div>
          <span className="font-mono text-xs text-ink-muted">ERR_404</span>
        </div>

        <p className="font-mono text-5xl md:text-6xl font-semibold tracking-tight text-ink-primary mb-3">
          404
        </p>
        <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-ink-primary mb-3">
          This endpoint does not exist.
        </h1>
        <p className="text-sm text-ink-secondary leading-relaxed mb-8">
          The page you requested may have moved, or the URL may be mistyped. Return to the
          platform overview or launch the Portfolio Analyzer.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[10px] bg-accent-primary px-4 py-2.5 text-sm font-medium text-white transition-all hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-[10px] border border-hairline bg-elevated px-4 py-2.5 text-sm font-medium text-ink-primary transition-colors hover:border-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary"
          >
            <Compass className="w-4 h-4 text-accent-secondary" />
            Open Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
