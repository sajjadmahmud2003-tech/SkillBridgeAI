'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Cpu,
  Terminal,
  CheckCircle2,
  Layers,
  Sparkles,
  FileText,
  ExternalLink,
  Scale,
  Lock,
  GitBranch,
} from 'lucide-react';

export default function DocsPage() {
  const [activeTab, setActiveTab] = useState<
    'architecture' | 'formula' | 'api' | 'security' | 'overview'
  >('architecture');

  return (
    <div className="min-h-screen bg-[#F8F7FF] text-slate-800 pb-20">
      <div className="bg-gradient-to-r from-[#4361EE] via-[#7B2FF7] to-[#5B21B6] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-[#5B21B6]/30 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-[#EC4899]/20 blur-3xl" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="flex items-center gap-2 text-cyan-200 text-xs font-semibold uppercase tracking-wider mb-3">
            <span>Technical Documentation</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            System Architecture &amp; Technical Specifications
          </h1>
          <p className="mt-3 text-base text-indigo-100 max-w-3xl">
            Architectural specifications, deterministic compatibility scoring details, API reference, and security boundaries for SkillBridge AI.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/analyzer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#4361EE] rounded-xl text-xs font-semibold hover:bg-slate-100 transition-colors shadow-sm"
            >
              <Cpu className="w-4 h-4" />
              Portfolio Analyzer
            </Link>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/15 text-white border border-white/25 rounded-xl text-xs font-semibold hover:bg-white/25 transition-colors"
            >
              Browse Marketplace
            </Link>
            <a
              href="https://github.com/sajjadmahmud2003-tech/SkillBridgeAI"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 text-indigo-100 border border-white/20 rounded-xl text-xs font-medium hover:bg-white/20 transition-colors"
            >
              <GitBranch className="w-4 h-4" />
              GitHub Repository
              <ExternalLink className="w-3.5 h-3.5 opacity-70" />
            </a>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-16 z-30 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto gap-2 py-3">
          {[
            { id: 'architecture', label: 'Architecture', icon: Layers },
            { id: 'formula', label: 'Scoring Formula', icon: Scale },
            { id: 'api', label: 'API Reference', icon: Terminal },
            { id: 'security', label: 'Security & Guardrails', icon: ShieldCheck },
            { id: 'overview', label: 'Methodology', icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveTab(
                    tab.id as 'architecture' | 'formula' | 'api' | 'security' | 'overview'
                  )
                }
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-[#F8F7FF]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {activeTab === 'architecture' && (
          <div className="space-y-8">
            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-600" />
                Dual-Engine Architecture
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                SkillBridge AI separates evidence extraction from candidate ranking so that hiring compatibility scores remain reproducible, transparent, and auditable.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="p-2 rounded-lg bg-blue-600 text-white">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      Evidence Extraction Engine
                    </h3>
                  </div>
                  <p className="text-xs text-slate-700">
                    <strong>Role:</strong> Inspects repository metadata, documentation, and semantic standards.
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-slate-600">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Gemini 1.5 Flash:</strong> Extracts structured skill evidence from public repositories.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>text-embedding-004:</strong> 768-dim vector retrieval over O*NET 15-1251.00 standards.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>
                        Categorizes capabilities as <code>Portfolio-Supported</code> or{' '}
                        <code>Self-Reported</code>.
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="p-6 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="p-2 rounded-lg bg-slate-900 text-white">
                      <Scale className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      Deterministic Matching Engine
                    </h3>
                  </div>
                  <p className="text-xs text-slate-700">
                    <strong>Role:</strong> Computes job compatibility scores without generative variance.
                  </p>
                  <ul className="mt-3 space-y-2 text-xs text-slate-600">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        Weighted formula:{' '}
                        <code>(R × 0.55) + (E × 0.25) + (P × 0.15) + (X × 0.05)</code>.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Factor breakdown surfaced directly on every job listing.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>Excludes candidate name, gender, and demographic attributes.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-4">Request Processing Pipeline</h3>
              <div className="bg-slate-900 text-slate-200 p-5 rounded-lg font-mono text-xs overflow-x-auto leading-relaxed space-y-1">
                <div>1. Candidate Repository URL Submission</div>
                <div className="text-cyan-400">
                  2. SSRF Guard (Strict github.com host whitelist, blocks RFC 1918 &amp; loopback)
                </div>
                <div className="text-blue-400">
                  3. Metadata &amp; Evidence Extraction (GitHub REST API v3 + Structured JSON)
                </div>
                <div className="text-emerald-400">
                  4. PostgreSQL + pgvector Storage &amp; HNSW Cosine Retrieval
                </div>
                <div className="text-slate-300">
                  5. Deterministic Match Scoring &amp; ATS Pipeline Persistence
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'formula' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Scale className="w-5 h-5 text-blue-600" />
                Deterministic Matching Formula
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Compatibility scores are bounded within <code>[0, 100]</code> and implemented in{' '}
                <code>src/lib/matching/index.ts</code>.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900 text-white font-mono text-center text-sm sm:text-base">
              Match Score = round(((R × 0.55) + (E × 0.25) + (P × 0.15) + (X × 0.05)) × 100)
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="border border-slate-200 rounded-lg p-5 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-900 text-sm">R: Required Skills Ratio</h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-semibold">
                    55%
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Weighted overlap between required role skills and candidate skills using case- and punctuation-normalized matching.
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg p-5 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-900 text-sm">E: Evidence Multiplier</h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                    25%
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Rewards skills verified via repository evidence (0.70–1.00) over unverified self-reported skills (0.20–0.50).
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg p-5 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-900 text-sm">P: Preferred Skills Ratio</h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-semibold">
                    15%
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Weighted coverage of optional and secondary technical competencies listed on the role.
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg p-5 bg-slate-50">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-slate-900 text-sm">X: Experience Alignment</h4>
                  <span className="text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                    5%
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Continuous ratio comparing candidate years of experience against the role&apos;s minimum requirement.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-blue-600" />
                API Endpoints
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Next.js App Router API handlers backing portfolio analysis, matching, career guidance, and telemetry.
              </p>
            </div>

            <div className="space-y-4">
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-600">
                    POST /api/jobs/match
                  </span>
                  <span className="text-[11px] text-slate-600">Calculate job match breakdown</span>
                </div>
                <div className="p-4 bg-slate-900 text-slate-200 font-mono text-xs overflow-x-auto">
                  <pre>{`// Request
{
  "jobId": "10000000-0000-0000-0000-000000000001",
  "candidateSkills": [...],
  "experienceYears": 4
}

// Response (200 OK)
{
  "score": 93,
  "breakdown": {
    "required_skills_match_ratio": 1.0,
    "portfolio_evidence_multiplier": 0.96,
    "preferred_skills_match_ratio": 0.5,
    "experience_alignment_score": 1.0
  }
}`}</pre>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-700">
                    GET /api/health/supabase
                  </span>
                  <span className="text-[11px] text-slate-600">
                    Database connectivity &amp; schema readiness
                  </span>
                </div>
                <div className="p-4 bg-slate-50 text-slate-700 text-xs">
                  Verifies Supabase URL configuration, connectivity, and table availability.
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-5 h-5 text-blue-600" />
              Security &amp; Data Controls
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-5 border border-slate-200 rounded-lg">
                <h4 className="font-bold text-slate-900 text-sm mb-1.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  SSRF Host Whitelisting
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Repository validation restricts requests to <code>github.com</code> and blocks loopback, RFC 1918 private subnets, and cloud metadata IPs.
                </p>
              </div>

              <div className="p-5 border border-slate-200 rounded-lg">
                <h4 className="font-bold text-slate-900 text-sm mb-1.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Passive Code Inspection
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Submitted repositories are parsed strictly as text and metadata; untrusted repository code is never executed on application servers.
                </p>
              </div>

              <div className="p-5 border border-slate-200 rounded-lg">
                <h4 className="font-bold text-slate-900 text-sm mb-1.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Prompt Boundary Isolation
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Retrieved knowledge chunks are enclosed in explicit{' '}
                  <code>&lt;RETRIEVED_KNOWLEDGE&gt;</code> delimiters and treated solely as reference data.
                </p>
              </div>

              <div className="p-5 border border-slate-200 rounded-lg">
                <h4 className="font-bold text-slate-900 text-sm mb-1.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Row Level Security (RLS)
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  PostgreSQL policies isolate candidate applications, learning progress, and employer job management by authenticated user ID.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Design Methodology
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              SkillBridge AI addresses signal loss in technical hiring by connecting competency claims directly to verifiable GitHub repository artifacts, pairing deterministic match calculations with transparent factor weights and occupational standards.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Rather than replacing human judgment with opaque screening verdicts, the platform equips hiring teams with structured code evidence while giving candidates clear visibility into skill gaps and learning resources.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
