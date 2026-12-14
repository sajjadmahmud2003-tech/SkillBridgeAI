'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { validateGitHubUrl, PortfolioAnalysisOutput } from '@/lib/portfolio';
import { VerificationBadge } from '@/components/ui/Badge';
import {
  Code2,
  Search,
  ShieldCheck,
  AlertTriangle,
  FileCode2,
  Star,
  ExternalLink,
  PlusCircle,
  Check,
  Sparkles,
} from 'lucide-react';

export default function PortfolioAnalyzerPage() {
  const { currentUser, addPortfolioAnalysis } = useApp();
  const [repoUrl, setRepoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PortfolioAnalysisOutput | null>(null);
  const [hasAddedToProfile, setHasAddedToProfile] = useState(false);

  const quickRepoExamples = [
    { label: 'vercel/next.js', url: 'https://github.com/vercel/next.js' },
    { label: 'tiangolo/fastapi', url: 'https://github.com/tiangolo/fastapi' },
    { label: 'langchain-ai/langchain', url: 'https://github.com/langchain-ai/langchain' },
  ];

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setHasAddedToProfile(false);

    const target = validateGitHubUrl(repoUrl);
    if (!target.isValid) {
      setError(target.error || 'Please enter a valid public GitHub repository URL.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/portfolio/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: repoUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze repository.');
      }

      setResult(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'An error occurred during repository analysis.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSkillsToProfile = () => {
    if (!result) return;

    const analysisId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `pa-${Date.now()}`;

    const analysisRecord = {
      id: analysisId,
      profile_id: currentUser.id,
      repo_url: result.repo_url,
      repo_name: result.repo_name,
      stars: result.stars,
      language: result.language,
      summary: result.summary,
      created_at: new Date().toISOString(),
      evidence: result.skills.map((s, idx) => ({
        id: `pe-${Date.now()}-${idx}`,
        analysis_id: analysisId,
        skill_name: s.skill_name,
        evidence_quote: s.evidence_quote,
        file_path: s.file_path,
        category: s.category,
        confidence: s.confidence,
        verification_level: s.verification_level,
      })),
    };

    addPortfolioAnalysis(analysisRecord);
    setHasAddedToProfile(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Blue & Violet Identity Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white p-6 sm:p-8 shadow-[0_10px_28px_rgba(67,97,238,0.2)] space-y-2 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-[#06B6D4]/25 blur-2xl" />
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/20">
          <Code2 className="w-3.5 h-3.5" />
          Repository Verification
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight relative z-10">
          GitHub Portfolio Analyzer
        </h1>
        <p className="text-xs sm:text-sm text-indigo-100 max-w-2xl relative z-10">
          Inspect public GitHub repositories to extract verifiable technical competencies backed by documentation, language metadata, and implementation evidence.
        </p>
      </div>

      {/* Repository Input Form */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#4361EE]/20 shadow-[0_2px_12px_rgba(67,97,238,0.06)] space-y-5">
        <form onSubmit={handleAnalyze} className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Public GitHub Repository URL
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#4361EE]">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4361EE]/40 focus:border-[#4361EE] text-sm text-slate-900 bg-[#F8F7FF]/50"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !repoUrl.trim()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white font-semibold text-sm hover:brightness-110 shadow-[0_4px_14px_rgba(67,97,238,0.28)] disabled:opacity-50 transition-all shrink-0"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze Repository
                </>
              )}
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-slate-500 font-medium">Public repositories:</span>
          {quickRepoExamples.map((opt) => (
            <button
              key={opt.url}
              type="button"
              onClick={() => {
                setRepoUrl(opt.url);
                setError(null);
              }}
              className="text-xs px-3 py-1 rounded-lg bg-[#F8F7FF] text-[#4361EE] border border-[#4361EE]/20 hover:bg-[#4361EE]/10 transition-colors font-mono"
            >
              {opt.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <div>
              <strong className="font-semibold">Unable to analyze repository: </strong>
              {error}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_20px_rgba(67,97,238,0.06)] space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900">{result.repo_name}</h2>
                <a
                  href={result.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center text-xs text-[#4361EE] hover:text-[#7B2FF7] hover:underline gap-1 font-medium"
                >
                  Open on GitHub <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">{result.summary}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span className="flex items-center gap-1">
                  <FileCode2 className="w-3.5 h-3.5 text-[#4361EE]" />
                  Primary Language: <strong className="text-slate-700">{result.language}</strong>
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500" />
                  {result.stars.toLocaleString()} Stars
                </span>
                {result.is_fallback && (
                  <span className="text-[11px] bg-[#F8F7FF] text-[#7B2FF7] px-2.5 py-0.5 rounded-md border border-[#7B2FF7]/20 font-medium">
                    Static Analysis Mode
                  </span>
                )}
              </div>
            </div>

            <div className="self-start md:self-auto shrink-0">
              <button
                type="button"
                onClick={handleAddSkillsToProfile}
                disabled={hasAddedToProfile}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  hasAddedToProfile
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white hover:brightness-110 shadow-sm'
                }`}
              >
                {hasAddedToProfile ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-700" />
                    Added to Profile
                  </>
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4" />
                    Save Verified Skills to Profile
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-4 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#4361EE]" />
              Extracted Skills &amp; Repository Evidence ({result.skills.length})
            </h3>

            {result.skills.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#F8F7FF] border border-slate-200 text-xs text-slate-500 text-center">
                No verifiable technical skills were detected in this repository&apos;s metadata or README.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.skills.map((skill, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl border border-slate-200/80 hover:border-[#7B2FF7]/35 bg-[#F8F7FF]/60 flex flex-col justify-between space-y-3 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 text-sm">{skill.skill_name}</span>
                        <VerificationBadge
                          level={skill.verification_level}
                          confidence={skill.confidence}
                        />
                      </div>
                      <p className="text-xs text-slate-600 bg-white p-2.5 rounded-lg border border-slate-200/80 leading-relaxed">
                        {skill.evidence_quote}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/70">
                      <span className="font-mono text-[#4361EE]">{skill.file_path}</span>
                      <span className="capitalize font-medium text-slate-500">
                        {skill.category.replace('_', '/')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#F8F7FF] border border-[#4361EE]/15 text-xs text-slate-600 leading-relaxed">
            <strong className="text-slate-800">Verification Policy: </strong>
            SkillBridge AI inspects public repository metadata and documentation passively without executing code. Detected technologies indicate usage evidence and are paired with confidence scores rather than assuming seniority.
          </div>
        </div>
      )}
    </div>
  );
}
