'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Terminal,
  Layers,
  Scale,
  Lock,
  GitBranch,
  ExternalLink,
  Code2,
} from 'lucide-react';

export default function DocsPage() {
  const [activeTab, setActiveTab] = useState<'architecture' | 'formula' | 'api' | 'security'>(
    'architecture'
  );

  return (
    <div className="min-h-screen bg-base text-ink-primary pb-20">
      <div className="border-b border-hairline bg-surface/60 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-4">
          <span className="font-mono text-[11px] uppercase tracking-wider text-accent-cyan">
            Architecture &amp; Specifications
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink-primary">
            Precision &amp; Proof Architecture
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary max-w-2xl">
            How SkillBridge AI separates passive GitHub evidence extraction from deterministic job compatibility scoring.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/analyzer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white text-xs font-medium"
            >
              <Code2 className="w-3.5 h-3.5" />
              Try Portfolio Analyzer
            </Link>
            <a
              href="https://github.com/sajjadmahmud2003-tech/SkillBridgeAI"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-elevated border border-hairline text-xs font-medium text-ink-primary hover:border-white/20"
            >
              <GitBranch className="w-3.5 h-3.5 text-accent-cyan" />
              GitHub Repository
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-16 z-30 bg-base/85 backdrop-blur-xl border-b border-hairline">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto gap-2 py-3">
          {[
            { id: 'architecture', label: 'AI Pipeline', icon: Layers },
            { id: 'formula', label: 'Scoring Formula', icon: Scale },
            { id: 'api', label: 'API Reference', icon: Terminal },
            { id: 'security', label: 'Security', icon: Lock },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveTab(tab.id as 'architecture' | 'formula' | 'api' | 'security')
                }
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-elevated border border-hairline text-ink-primary'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-accent-cyan' : 'text-ink-muted'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-6">
        {activeTab === 'architecture' && (
          <div className="rounded-panel bg-surface border border-hairline p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-ink-primary">
                Animated End-to-End Pipeline
              </h2>
              <p className="text-xs text-ink-secondary mt-1">
                Generative models extract structured repository evidence; deterministic math computes rankings.
              </p>
            </div>

            <div className="p-4 sm:p-6 rounded-xl bg-base border border-hairline overflow-x-auto">
              <svg viewBox="0 0 760 120" className="w-full min-w-[600px] h-28">
                <defs>
                  <linearGradient id="docs-flow" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#6366F1" />
                    <stop offset="100%" stopColor="#06B6D4" />
                  </linearGradient>
                </defs>
                {[
                  { x1: 165, x2: 205 },
                  { x1: 355, x2: 395 },
                  { x1: 545, x2: 585 },
                ].map((seg, i) => (
                  <motion.line
                    key={i}
                    x1={seg.x1}
                    y1={60}
                    x2={seg.x2}
                    y2={60}
                    stroke="url(#docs-flow)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.7, delay: i * 0.2 }}
                  />
                ))}

                {[
                  { x: 15, title: '01 INGESTION', sub: 'SSRF Whitelist' },
                  { x: 205, title: '02 AUDITOR', sub: 'Gemini 1.5 Flash' },
                  { x: 395, title: '03 PGVECTOR', sub: 'O*NET HNSW' },
                  { x: 585, title: '04 MATCHER', sub: 'Deterministic' },
                ].map((node) => (
                  <g key={node.title} transform={`translate(${node.x}, 24)`}>
                    <rect
                      width="150"
                      height="72"
                      rx="12"
                      fill="var(--bg-elevated)"
                      stroke="var(--border-hairline)"
                    />
                    <text
                      x="16"
                      y="32"
                      fill="#06B6D4"
                      fontSize="10"
                      fontFamily="monospace"
                      fontWeight="600"
                    >
                      {node.title}
                    </text>
                    <text x="16" y="52" fill="var(--text-primary)" fontSize="12" fontWeight="600">
                      {node.sub}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        )}

        {activeTab === 'formula' && (
          <div className="rounded-panel bg-surface border border-hairline p-6 sm:p-8 space-y-6">
            <h2 className="text-lg font-semibold text-ink-primary">
              Deterministic 4-Factor Scoring
            </h2>
            <div className="p-5 rounded-xl bg-base border border-hairline font-mono text-center text-sm text-accent-cyan">
              Match Score = round(((R × 0.55) + (E × 0.25) + (P × 0.15) + (X × 0.05)) × 100)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-elevated border border-hairline space-y-1">
                <div className="font-mono text-accent-cyan">R · 55%</div>
                <div className="font-semibold text-ink-primary">Required Skills Overlap</div>
                <p className="text-ink-secondary">
                  Weighted overlap using normalized skill names.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-elevated border border-hairline space-y-1">
                <div className="font-mono text-accent-cyan">E · 25%</div>
                <div className="font-semibold text-ink-primary">Portfolio Evidence Tier</div>
                <p className="text-ink-secondary">
                  Rewards Portfolio-Supported skills over Self-Reported claims.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-elevated border border-hairline space-y-1">
                <div className="font-mono text-accent-cyan">P · 15%</div>
                <div className="font-semibold text-ink-primary">Preferred Skills Ratio</div>
                <p className="text-ink-secondary">Secondary and nice-to-have role skills.</p>
              </div>
              <div className="p-4 rounded-xl bg-elevated border border-hairline space-y-1">
                <div className="font-mono text-accent-cyan">X · 5%</div>
                <div className="font-semibold text-ink-primary">Experience Alignment</div>
                <p className="text-ink-secondary">
                  Continuous ratio against minimum required years.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="rounded-panel bg-surface border border-hairline p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-semibold text-ink-primary">REST Endpoints</h2>
            <div className="p-4 rounded-xl bg-base border border-hairline font-mono text-xs text-ink-secondary space-y-2">
              <div>
                <span className="text-accent-cyan">POST</span> /api/portfolio/analyze
              </div>
              <div>
                <span className="text-accent-cyan">POST</span> /api/jobs/match
              </div>
              <div>
                <span className="text-accent-cyan">POST</span> /api/career/advisor
              </div>
              <div>
                <span className="text-accent-indigo">GET</span> /api/analytics
              </div>
              <div>
                <span className="text-accent-indigo">GET</span> /api/health/supabase
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="rounded-panel bg-surface border border-hairline p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                title: 'SSRF Host Whitelisting',
                desc: 'Strictly permits github.com and blocks localhost, RFC 1918 subnets, and cloud metadata endpoints.',
              },
              {
                title: 'Zero Remote Code Execution',
                desc: 'Repositories are inspected strictly as passive metadata and text.',
              },
              {
                title: 'Prompt Boundary Tags',
                desc: 'RAG context is wrapped in <RETRIEVED_KNOWLEDGE> passive data delimiters.',
              },
              {
                title: 'PostgreSQL Row Level Security',
                desc: 'Tenant isolation across candidate applications, skills, and employer openings.',
              },
            ].map((item) => (
              <div key={item.title} className="p-4 rounded-xl bg-elevated border border-hairline space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-ink-primary">
                  <ShieldCheck className="w-4 h-4 text-accent-cyan" />
                  {item.title}
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
