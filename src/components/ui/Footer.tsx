import React from 'react';
import Link from 'next/link';
import { Code2, ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Code2 className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                SkillBridge<span className="text-blue-400"> AI</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Connecting software engineers with global teams through repository evidence, explainable matching, and structured career guidance.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              For Candidates
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/analyzer" className="hover:text-white transition-colors">
                  Portfolio Analyzer
                </Link>
              </li>
              <li>
                <Link href="/jobs" className="hover:text-white transition-colors">
                  Job Marketplace
                </Link>
              </li>
              <li>
                <Link href="/advisor" className="hover:text-white transition-colors">
                  Career Advisor
                </Link>
              </li>
              <li>
                <Link href="/roadmap" className="hover:text-white transition-colors">
                  Learning Roadmap
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              For Employers
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/employer" className="hover:text-white transition-colors">
                  ATS Pipeline
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="hover:text-white transition-colors">
                  Pipeline Analytics
                </Link>
              </li>
              <li>
                <Link href="/docs" className="hover:text-white transition-colors">
                  System Documentation
                </Link>
              </li>
              <li>
                <Link href="/auth" className="hover:text-white transition-colors">
                  Sign In / Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Verification Standards
            </h4>
            <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] leading-relaxed text-slate-300">
              <div className="flex items-center gap-1.5 text-cyan-400 font-semibold mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Evidence-Based Evaluation
              </div>
              Compatibility scores derive from repository artifacts and explicit role criteria without demographic inputs.
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>© {new Date().getFullYear()} SkillBridge AI. All rights reserved.</div>
          <div className="flex items-center gap-6">
            <Link href="/docs" className="hover:text-slate-300 transition-colors">
              Architecture &amp; API Docs
            </Link>
            <Link href="/auth" className="hover:text-slate-300 transition-colors">
              Account Access
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
