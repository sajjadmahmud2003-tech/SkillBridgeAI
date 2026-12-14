import React from 'react';
import Link from 'next/link';
import { Code2, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-base text-ink-secondary border-t border-hairline text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-elevated border border-hairline flex items-center justify-center">
                <Code2 className="w-3.5 h-3.5 text-accent-cyan" />
              </div>
              <span className="text-sm font-semibold text-ink-primary tracking-tight">
                SkillBridge <span className="font-mono text-accent-cyan">AI</span>
              </span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              Skills you can prove, not just claim. GitHub repository verification and deterministic matching for global engineering teams.
            </p>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-primary mb-3">
              Candidates
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/analyzer" className="hover:text-ink-primary transition-colors">
                  Portfolio Analyzer
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-ink-primary transition-colors">
                  Job Marketplace
                </Link>
              </li>
              <li>
                <Link href="/advisor" className="hover:text-ink-primary transition-colors">
                  Career Advisor
                </Link>
              </li>
              <li>
                <Link href="/roadmap" className="hover:text-ink-primary transition-colors">
                  Learning Roadmap
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-primary mb-3">
              Employers
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/employer" className="hover:text-ink-primary transition-colors">
                  ATS Pipeline
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="hover:text-ink-primary transition-colors">
                  Analytics
                </Link>
              </li>
              <li>
                <Link href="/docs" className="hover:text-ink-primary transition-colors">
                  Architecture &amp; Docs
                </Link>
              </li>
              <li>
                <Link href="/auth" className="hover:text-ink-primary transition-colors">
                  Sign in / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-ink-primary mb-3">
              Verification
            </h4>
            <div className="p-3.5 rounded-card bg-surface border border-hairline text-[11px] leading-relaxed text-ink-secondary">
              <div className="flex items-center gap-1.5 text-accent-cyan font-medium mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Zero-bias deterministic scoring
              </div>
              Scores reflect verified repository evidence and explicit role requirements.
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-hairline flex flex-col sm:flex-row items-center justify-between text-xs text-ink-muted gap-4">
          <div className="font-mono">© {new Date().getFullYear()} SkillBridge AI</div>
          <div className="flex items-center gap-6">
            <Link href="/docs" className="hover:text-ink-primary transition-colors">
              Architecture
            </Link>
            <Link href="/auth" className="hover:text-ink-primary transition-colors">
              Account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
