'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/Toast';
import { validateGitHubUrl, PortfolioAnalysisOutput } from '@/lib/portfolio';
import { VerificationBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { Skeleton } from '@/components/ui/Skeleton';
import {
  Github,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  FileCode2,
  Star,
  ExternalLink,
  PlusCircle,
  Check,
  ChevronDown,
  Terminal,
  ArrowRight,
  Lock,
  Clock,
} from 'lucide-react';

const PIPELINE_STEPS = [
  'Fetching repository metadata',
  'Reading README & manifests',
  'Mapping language signals',
  'Verifying skill evidence',
];

const CHART_COLORS = ['#06B6D4', '#6366F1', '#3B82F6', '#818CF8', '#22D3EE', '#64748B'];

export default function PortfolioAnalyzerPage() {
  const { currentUser, addPortfolioAnalysis, authUserId, isDemoMode } = useApp();
  const { toast } = useToast();

  const [repoUrl, setRepoUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [streamLines, setStreamLines] = useState<string[]>([]);
  const [error, setError] = useState<{ title: string; detail: string; kind: 'invalid' | 'private' | 'rate' | 'generic' } | null>(null);
  const [result, setResult] = useState<PortfolioAnalysisOutput | null>(null);
  const [hasAddedToProfile, setHasAddedToProfile] = useState(false);
  const [expandedEvidenceIdx, setExpandedEvidenceIdx] = useState<number | null>(0);

  const exampleRepos = [
    { label: 'vercel/next.js', url: 'https://github.com/vercel/next.js' },
    { label: 'tiangolo/fastapi', url: 'https://github.com/tiangolo/fastapi' },
    { label: 'langchain-ai/langchain', url: 'https://github.com/langchain-ai/langchain' },
  ];

  // Instant client validation indicator
  const trimmedUrl = repoUrl.trim();
  const urlValidation = trimmedUrl ? validateGitHubUrl(trimmedUrl) : null;

  useEffect(() => {
    if (!isLoading) return;
    setActiveStep(0);
    setStreamLines(['> Validating github.com host whitelist... OK']);

    const timers = [
      setTimeout(() => {
        setActiveStep(1);
        setStreamLines((prev) => [...prev, '> GET /repos/{owner}/{repo} (GitHub REST v3)']);
      }, 450),
      setTimeout(() => {
        setActiveStep(2);
        setStreamLines((prev) => [...prev, '> Parsing README.md & package manifests passively...']);
      }, 950),
      setTimeout(() => {
        setActiveStep(3);
        setStreamLines((prev) => [...prev, '> Extracting Portfolio-Supported evidence tokens...']);
      }, 1450),
    ];

    return () => timers.forEach(clearTimeout);
  }, [isLoading]);

  const handleAnalyze = async (e?: React.FormEvent, overrideUrl?: string) => {
    if (e) e.preventDefault();
    const targetUrl = (overrideUrl ?? repoUrl).trim();
    setError(null);
    setHasAddedToProfile(false);

    const target = validateGitHubUrl(targetUrl);
    if (!target.isValid) {
      setError({
        title: 'Invalid GitHub URL',
        detail: target.error || 'Enter a valid public https://github.com/owner/repo URL.',
        kind: 'invalid',
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const res = await fetch('/api/portfolio/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        const msg = String(data.error || 'Failed to analyze repository.');
        const lower = msg.toLowerCase();
        setError({
          title: lower.includes('rate limit')
            ? 'GitHub API rate limit reached'
            : lower.includes('private') || lower.includes('not found')
            ? 'Repository unavailable or private'
            : 'Analysis failed',
          detail: msg,
          kind: lower.includes('rate limit')
            ? 'rate'
            : lower.includes('private') || lower.includes('not found')
            ? 'private'
            : 'generic',
        });
        return;
      }

      setResult(data);
      setExpandedEvidenceIdx(0);
    } catch (err: unknown) {
      setError({
        title: 'Network error',
        detail: err instanceof Error ? err.message : 'Unable to reach analysis service.',
        kind: 'generic',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSkillsToProfile = () => {
    if (!result) return;
    if (!authUserId && !isDemoMode) {
      toast({
        title: 'Sign in required',
        description: 'Sign in or create an account to save verified skills to your profile.',
        variant: 'info',
      });
      return;
    }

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
    toast({
      title: 'Verified skills added to profile',
      description: `${result.skills.length} competencies from ${result.repo_name} are now active in job matching.`,
      variant: 'success',
    });
  };

  // Compute Verified Score & category distribution for Donut Chart
  const verifiedScore = result
    ? Math.min(
        98,
        Math.round(
          (result.skills.reduce((acc, s) => acc + s.confidence, 0) /
            Math.max(1, result.skills.length)) *
            100
        )
      )
    : 0;

  const categoryBreakdown = result
    ? Object.entries(
        result.skills.reduce<Record<string, number>>((acc, sk) => {
          const label = sk.category.replace('_', '/').toUpperCase();
          acc[label] = (acc[label] || 0) + 1;
          return acc;
        }, {})
      ).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-elevated border border-hairline font-mono text-[11px] text-accent-cyan">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Passive Repository Verification</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink-primary">
          Portfolio Analyzer
        </h1>
        <p className="text-sm text-ink-secondary max-w-2xl">
          Paste any public GitHub repository to extract evidence-backed skills, confidence scores, and file-level citations.
        </p>
      </div>

      {/* Cinematic Input */}
      <div className="border-gradient-subtle rounded-panel bg-surface p-5 sm:p-7 shadow-2xl space-y-5">
        <form onSubmit={(e) => handleAnalyze(e)} className="space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="github-repo-input"
              className="font-mono text-[11px] uppercase tracking-wider text-ink-muted"
            >
              Public GitHub Repository URL
            </label>
            {urlValidation && (
              <span
                className={`font-mono text-[11px] ${
                  urlValidation.isValid ? 'text-accent-cyan' : 'text-rose-400'
                }`}
              >
                {urlValidation.isValid
                  ? `✓ ${urlValidation.owner}${urlValidation.repo ? `/${urlValidation.repo}` : ''}`
                  : 'Invalid URL'}
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Github className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="github-repo-input"
                type="url"
                value={repoUrl}
                onChange={(e) => {
                  setRepoUrl(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="https://github.com/owner/repository"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-base border border-hairline text-sm font-mono text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent-cyan/60 focus:ring-1 focus:ring-accent-cyan/40 transition-colors"
                required
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isLoading || !trimmedUrl}
              className="shrink-0"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Verify Repository
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Example Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="font-mono text-[11px] text-ink-muted">Examples:</span>
          {exampleRepos.map((opt) => (
            <button
              key={opt.url}
              type="button"
              onClick={() => {
                setRepoUrl(opt.url);
                handleAnalyze(undefined, opt.url);
              }}
              className="px-2.5 py-1 rounded-lg bg-elevated border border-hairline hover:border-accent-cyan/40 text-xs font-mono text-ink-secondary hover:text-ink-primary transition-colors"
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-3"
            >
              {error.kind === 'private' ? (
                <Lock className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              ) : error.kind === 'rate' ? (
                <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1 text-xs">
                <div className="font-semibold text-rose-300">{error.title}</div>
                <div className="text-rose-200/80">{error.detail}</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Analysis Sequence (Pipeline + Mono Terminal Stream + Skeletons) */}
      {isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 rounded-card bg-surface border border-hairline p-6 space-y-4">
            <div className="font-mono text-[11px] uppercase tracking-wider text-accent-cyan">
              Verification Pipeline
            </div>
            <div className="space-y-3">
              {PIPELINE_STEPS.map((step, i) => {
                const done = i < activeStep;
                const current = i === activeStep;
                return (
                  <div key={step} className="flex items-center gap-3 text-xs">
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] border ${
                        done
                          ? 'bg-accent-cyan/20 border-accent-cyan text-accent-cyan'
                          : current
                          ? 'bg-accent-indigo/20 border-accent-indigo text-indigo-300'
                          : 'bg-elevated border-hairline text-ink-muted'
                      }`}
                    >
                      {done ? '✓' : i + 1}
                    </div>
                    <span
                      className={
                        done || current ? 'text-ink-primary font-medium' : 'text-ink-muted'
                      }
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="w-full h-1.5 rounded-full bg-elevated overflow-hidden mt-2">
              <motion.div
                className="h-full bg-gradient-to-r from-[#6366F1] to-[#06B6D4]"
                initial={{ width: '15%' }}
                animate={{ width: `${((activeStep + 1) / PIPELINE_STEPS.length) * 100}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </div>

          <div className="lg:col-span-3 rounded-card bg-surface border border-hairline p-6 space-y-4">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              <Terminal className="w-3.5 h-3.5 text-accent-cyan" />
              Evidence Stream
            </div>
            <div className="rounded-xl bg-base border border-hairline p-4 font-mono text-xs text-accent-cyan space-y-1.5 min-h-[120px]">
              {streamLines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          </div>
        </div>
      )}

      {/* Results View */}
      {result && !isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="space-y-6"
        >
          {/* Top Overview Bento */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <SpotlightCard className="lg:col-span-2 p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-xl font-bold font-mono text-ink-primary">
                      {result.repo_name}
                    </h2>
                    <a
                      href={result.repo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-accent-cyan hover:underline font-mono"
                    >
                      GitHub <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed max-w-xl">
                    {result.summary}
                  </p>
                </div>

                <ScoreRing score={verifiedScore} size={92} label="Verified" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-hairline">
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-ink-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <FileCode2 className="w-3.5 h-3.5 text-accent-cyan" />
                    {result.language}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-amber-400" />
                    {result.stars.toLocaleString()}
                  </span>
                  <span className="text-ink-muted">
                    {result.skills.length} skills extracted
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    type="button"
                    variant={hasAddedToProfile ? 'secondary' : 'primary'}
                    onClick={handleAddSkillsToProfile}
                    disabled={hasAddedToProfile}
                  >
                    {hasAddedToProfile ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-accent-cyan" />
                        Added to profile
                      </>
                    ) : (
                      <>
                        <PlusCircle className="w-3.5 h-3.5" />
                        Add to profile
                      </>
                    )}
                  </Button>
                  <Link
                    href="/jobs"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-elevated border border-hairline text-ink-primary hover:border-accent-cyan/40 transition-colors"
                  >
                    See matching jobs
                    <ArrowRight className="w-3.5 h-3.5 text-accent-cyan" />
                  </Link>
                </div>
              </div>
            </SpotlightCard>

            {/* Skill Category Donut */}
            <div className="rounded-card bg-surface border border-hairline p-6 flex flex-col justify-between">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Skill Distribution
                </div>
                <div className="text-sm font-semibold text-ink-primary mt-0.5">
                  Domain Coverage
                </div>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={66}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryBreakdown.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#14141C',
                        borderColor: 'rgba(255,255,255,0.1)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        color: '#F4F4F6',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2">
                {categoryBreakdown.map((item, idx) => (
                  <span
                    key={item.name}
                    className="inline-flex items-center gap-1.5 font-mono text-[10px] text-ink-secondary"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    {item.name} ({item.value})
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Skill Cards with Expandable Evidence Trail */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-wider text-ink-secondary">
                Verified Competencies &amp; Evidence Trail ({result.skills.length})
              </h3>
              <span className="font-mono text-[11px] text-ink-muted">
                Click any card to expand evidence
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {result.skills.map((skill, idx) => {
                const isExpanded = expandedEvidenceIdx === idx;
                const pct = Math.round(skill.confidence * 100);
                return (
                  <SpotlightCard key={idx} className="p-5">
                    <button
                      type="button"
                      onClick={() => setExpandedEvidenceIdx(isExpanded ? null : idx)}
                      className="w-full text-left space-y-3 focus:outline-none"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink-primary">
                          {skill.skill_name}
                        </span>
                        <div className="flex items-center gap-2">
                          <VerificationBadge
                            level={skill.verification_level}
                            confidence={skill.confidence}
                          />
                          <ChevronDown
                            className={`w-4 h-4 text-ink-muted transition-transform ${
                              isExpanded ? 'rotate-180 text-accent-cyan' : ''
                            }`}
                          />
                        </div>
                      </div>

                      {/* Confidence Meter */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between font-mono text-[10px] text-ink-muted">
                          <span className="uppercase">{skill.category.replace('_', '/')}</span>
                          <span className="text-accent-cyan tabular-nums">{pct}% confidence</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-elevated overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#6366F1] to-[#06B6D4]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </button>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 pt-3 border-t border-hairline space-y-2">
                            <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                              Evidence Trail · <span className="text-accent-cyan">{skill.file_path}</span>
                            </div>
                            <p className="font-mono text-xs text-ink-secondary bg-base p-3 rounded-lg border border-hairline leading-relaxed">
                              {skill.evidence_quote}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </SpotlightCard>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}

      {/* Initial Empty State */}
      {!result && !isLoading && !error && (
        <div className="rounded-card bg-surface border border-hairline p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-elevated border border-hairline flex items-center justify-center mx-auto">
            <Github className="w-5 h-5 text-accent-cyan" />
          </div>
          <h3 className="text-sm font-semibold text-ink-primary">
            Ready to verify a repository
          </h3>
          <p className="text-xs text-ink-secondary max-w-md mx-auto leading-relaxed">
            Enter a public GitHub URL above or pick an example repository to inspect extracted skills, confidence meters, and file-level citations.
          </p>
        </div>
      )}
    </div>
  );
}
