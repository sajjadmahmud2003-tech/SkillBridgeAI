'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { rankJobsForCandidate } from '@/lib/matching';
import { StageBadge, RemoteBadge, VerificationBadge } from '@/components/ui/Badge';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  Sparkles,
  Code2,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Briefcase,
  GitBranch,
} from 'lucide-react';

export default function CandidateDashboard() {
  const {
    currentUser,
    candidateSkills,
    jobs,
    applications,
    portfolioAnalyses,
    learningResources,
    learningProgress,
    isDemoMode,
  } = useApp();

  const visibleJobs = jobs.filter((j) => j.is_active && (isDemoMode || !j.is_demo));
  const rankedJobs = rankJobsForCandidate(visibleJobs, candidateSkills, currentUser.experience_years);
  const topRecommendedJobs = rankedJobs.slice(0, 3);

  const verifiedSkills = candidateSkills.filter((s) => s.verification_level !== 'Self-Reported');
  const userApplications = applications.filter((a) => a.candidate_id === currentUser.id);

  // Average verified skill score (0 when no verified skills exist)
  const avgSkillScore =
    verifiedSkills.length > 0
      ? Math.round(
          (verifiedSkills.reduce((acc, s) => acc + s.confidence, 0) / verifiedSkills.length) * 100
        )
      : 0;

  const completedCourses = learningResources.filter(
    (r) => learningProgress[r.id] === 'completed'
  ).length;
  const roadmapPct =
    learningResources.length > 0
      ? Math.round((completedCourses / learningResources.length) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Top Bento Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Verified Score Card */}
        <SpotlightCard className="md:col-span-4 p-6 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan">
              Verified Profile
            </span>
            <h1 className="text-lg font-bold text-ink-primary tracking-tight">
              {currentUser.full_name}
            </h1>
            <p className="text-xs text-ink-secondary line-clamp-2">
              {verifiedSkills.length} verified skills · {portfolioAnalyses.length} analyzed repos
            </p>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent-cyan hover:underline pt-1"
            >
              View public profile <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <ScoreRing score={avgSkillScore} size={86} label="Verified" />
        </SpotlightCard>

        {/* Animated SVG Node Graph: Repository -> Skills -> Jobs */}
        <SpotlightCard className="md:col-span-8 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Evidence Pipeline
              </span>
              <h2 className="text-sm font-semibold text-ink-primary">
                Repository → Verified Skills → Matched Roles
              </h2>
            </div>
            <Link
              href="/analyzer"
              className="font-mono text-[11px] text-accent-cyan hover:underline"
            >
              + Verify new repo
            </Link>
          </div>

          <div className="relative py-2">
            <svg
              viewBox="0 0 640 96"
              className="w-full h-24 overflow-visible"
              aria-label="Evidence flow from repository to skills to matched jobs"
            >
              <defs>
                <linearGradient id="node-flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
              </defs>

              <motion.path
                d="M 150 48 C 210 48, 220 48, 260 48"
                fill="none"
                stroke="url(#node-flow-grad)"
                strokeWidth="2"
                strokeDasharray="4 4"
                initial={{ pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
              />
              <motion.path
                d="M 390 48 C 440 48, 450 48, 490 48"
                fill="none"
                stroke="url(#node-flow-grad)"
                strokeWidth="2"
                strokeDasharray="4 4"
                initial={{ pathLength: 0, opacity: 0.3 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.25, ease: 'easeOut' }}
              />

              {/* Node 1: Repo */}
              <g transform="translate(8, 18)">
                <rect
                  width="142"
                  height="60"
                  rx="12"
                  fill="var(--bg-elevated)"
                  stroke="var(--border-hairline)"
                />
                <text x="16" y="26" fill="var(--text-muted)" fontSize="10" fontFamily="monospace">
                  REPOSITORY
                </text>
                <text x="16" y="45" fill="var(--text-primary)" fontSize="12" fontWeight="600">
                  {portfolioAnalyses.length} Audited
                </text>
              </g>

              {/* Node 2: Skills */}
              <g transform="translate(258, 18)">
                <rect
                  width="134"
                  height="60"
                  rx="12"
                  fill="var(--bg-elevated)"
                  stroke="rgba(6, 182, 212, 0.35)"
                />
                <text x="16" y="26" fill="#06B6D4" fontSize="10" fontFamily="monospace">
                  SKILLS
                </text>
                <text x="16" y="45" fill="var(--text-primary)" fontSize="12" fontWeight="600">
                  {verifiedSkills.length} Verified
                </text>
              </g>

              {/* Node 3: Jobs */}
              <g transform="translate(490, 18)">
                <rect
                  width="142"
                  height="60"
                  rx="12"
                  fill="var(--bg-elevated)"
                  stroke="rgba(99, 102, 241, 0.35)"
                />
                <text x="16" y="26" fill="#818CF8" fontSize="10" fontFamily="monospace">
                  TOP MATCH
                </text>
                <text x="16" y="45" fill="var(--text-primary)" fontSize="12" fontWeight="600">
                  {topRecommendedJobs[0] ? `${topRecommendedJobs[0].score}% Fit` : 'Ready'}
                </text>
              </g>
            </svg>
          </div>
        </SpotlightCard>
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recommended Jobs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-card bg-surface border border-hairline p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent-cyan" />
                  Recommended Roles
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  Deterministic compatibility against your verified skills.
                </p>
              </div>
              <Link
                href="/jobs"
                className="font-mono text-xs text-accent-cyan hover:underline flex items-center gap-1"
              >
                All ({jobs.length}) <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {topRecommendedJobs.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No active roles"
                description="Roles will appear here once posted."
              />
            ) : (
              <div className="space-y-3">
                {topRecommendedJobs.map(({ job, score, breakdown }) => (
                  <div
                    key={job.id}
                    className="p-4 rounded-xl bg-elevated/60 border border-hairline hover:border-accent-cyan/35 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-ink-primary truncate">
                          {job.title}
                        </h3>
                        <RemoteBadge policy={job.remote_policy} />
                      </div>
                      <div className="font-mono text-[11px] text-ink-muted">
                        {job.company_name} · {job.location}
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {breakdown.matched_required_skills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded bg-cyan-500/10 text-accent-cyan border border-cyan-500/20 font-mono text-[10px]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
                      <div className="text-right">
                        <div className="font-mono text-lg font-bold text-ink-primary tabular-nums leading-none">
                          {score}%
                        </div>
                        <div className="font-mono text-[10px] text-ink-muted">match</div>
                      </div>
                      <Link
                        href="/jobs"
                        className="p-2 rounded-lg bg-surface border border-hairline text-ink-secondary hover:text-accent-cyan transition-colors"
                        aria-label={`Inspect ${job.title}`}
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="rounded-card bg-surface border border-hairline p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-accent-indigo" />
                Recent Activity
              </h2>
              <span className="font-mono text-[11px] text-ink-muted">
                {userApplications.length} applications
              </span>
            </div>

            {userApplications.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No applications yet"
                description="Apply to matched roles in the marketplace to track stage updates here."
              />
            ) : (
              <div className="divide-y divide-hairline">
                {userApplications.map((app) => {
                  const job = jobs.find((j) => j.id === app.job_id);
                  return (
                    <div
                      key={app.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-ink-primary truncate">
                          {job?.title || 'Role Application'}
                        </div>
                        <div className="font-mono text-[11px] text-ink-muted">
                          {job?.company_name} · {new Date(app.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-xs text-accent-cyan tabular-nums">
                          {app.match_score}%
                        </span>
                        <StageBadge stage={app.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Top Skills */}
          <div className="rounded-card bg-surface border border-hairline p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
                <Code2 className="w-4 h-4 text-accent-cyan" />
                Top Verified Skills
              </h2>
              <Link href="/profile" className="font-mono text-xs text-accent-cyan hover:underline">
                Manage
              </Link>
            </div>

            <div className="space-y-2.5">
              {verifiedSkills.slice(0, 5).map((sk) => (
                <div
                  key={sk.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-elevated/60 border border-hairline"
                >
                  <span className="text-xs font-medium text-ink-primary">{sk.skill_name}</span>
                  <VerificationBadge
                    level={sk.verification_level}
                    confidence={sk.confidence}
                  />
                </div>
              ))}
              {verifiedSkills.length === 0 && (
                <p className="text-xs text-ink-muted">
                  Run a repository scan in Portfolio Analyzer to verify skills.
                </p>
              )}
            </div>
          </div>

          {/* Roadmap Progress */}
          <div className="rounded-card bg-surface border border-hairline p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-accent-cyan" />
                Roadmap Progress
              </h2>
              <span className="font-mono text-xs text-accent-cyan tabular-nums">
                {roadmapPct}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-elevated overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#6366F1] to-[#06B6D4] transition-all duration-300"
                style={{ width: `${roadmapPct}%` }}
              />
            </div>
            <div className="space-y-2">
              {learningResources.slice(0, 3).map((res) => {
                const status = learningProgress[res.id] || 'not_started';
                return (
                  <div
                    key={res.id}
                    className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-elevated/50 border border-hairline"
                  >
                    <span className="text-ink-secondary truncate">{res.title}</span>
                    <span className="font-mono text-[10px] text-ink-muted shrink-0">
                      {status.replace('_', ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent-cyan hover:underline"
            >
              Open Roadmap <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {/* Career Advisor CTA */}
          <div className="border-gradient-subtle rounded-card bg-surface p-6 space-y-3">
            <Sparkles className="w-4 h-4 text-accent-cyan" />
            <h3 className="text-sm font-semibold text-ink-primary">Career Advisor</h3>
            <p className="text-xs text-ink-secondary leading-relaxed">
              Ask role-transition questions grounded in your verified skills and O*NET standards.
            </p>
            <Link
              href="/advisor"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-elevated border border-hairline text-xs font-medium text-ink-primary hover:border-accent-cyan/40 transition-colors"
            >
              Ask Career Advisor <ArrowRight className="w-3.5 h-3.5 text-accent-cyan" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
