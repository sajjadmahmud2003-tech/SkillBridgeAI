'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { rankJobsForCandidate } from '@/lib/matching';
import { StageBadge, RemoteBadge } from '@/components/ui/Badge';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  Sparkles,
  Code2,
  BookOpen,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Briefcase,
  Bookmark,
} from 'lucide-react';

export default function CandidateDashboard() {
  const {
    currentUser,
    candidateSkills,
    jobs,
    applications,
    savedJobIds,
    portfolioAnalyses,
    learningResources,
    learningProgress,
  } = useApp();

  const rankedJobs = rankJobsForCandidate(jobs, candidateSkills, currentUser.experience_years);
  const topRecommendedJobs = rankedJobs.slice(0, 3);

  const verifiedSkills = candidateSkills.filter((s) => s.verification_level !== 'Self-Reported');
  const selfReportedSkills = candidateSkills.filter((s) => s.verification_level === 'Self-Reported');
  const userApplications = applications.filter((a) => a.candidate_id === currentUser.id);

  let completionScore = 40;
  if (currentUser.bio) completionScore += 15;
  if (currentUser.github_url) completionScore += 15;
  if (verifiedSkills.length > 0) completionScore += 20;
  if (portfolioAnalyses.length > 0) completionScore += 10;
  completionScore = Math.min(100, completionScore);

  const prioritizedResources = learningResources.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Top Welcome & Readiness Bar */}
      <div className="rounded-2xl bg-gradient-to-r from-[#4361EE] via-[#7B2FF7] to-[#5B21B6] text-white p-6 sm:p-7 shadow-[0_10px_30px_rgba(67,97,238,0.2)] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#EC4899]/25 blur-2xl" />
        <div className="relative z-10">
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {currentUser.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100 mt-1 max-w-xl">
            {currentUser.headline || 'Manage verified portfolio skills, job matches, and applications.'}
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 bg-white/15 backdrop-blur-md px-4 py-3 rounded-xl border border-white/20 min-w-[260px]">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <span className="text-indigo-100">Profile Readiness</span>
              <span className="text-white tabular-nums">{completionScore}%</span>
            </div>
            <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#06B6D4] to-emerald-300 h-full rounded-full transition-all duration-500"
                style={{ width: `${completionScore}%` }}
              />
            </div>
          </div>
          <Link
            href="/profile"
            className="text-xs font-semibold text-white bg-white/20 hover:bg-white/30 px-2.5 py-1.5 rounded-lg transition-colors shrink-0"
          >
            Edit
          </Link>
        </div>
      </div>

      {/* Colorful KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <Card className="border-t-2 border-t-[#4361EE]">
          <CardContent className="p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Verified Skills</span>
              <span className="w-8 h-8 rounded-lg bg-[#4361EE]/10 text-[#4361EE] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {verifiedSkills.length}
            </div>
            <div className="text-[11px] text-slate-500">Portfolio-supported credentials</div>
          </CardContent>
        </Card>

        <Card className="border-t-2 border-t-[#7B2FF7]">
          <CardContent className="p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Applications</span>
              <span className="w-8 h-8 rounded-lg bg-[#7B2FF7]/10 text-[#7B2FF7] flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {userApplications.length}
            </div>
            <div className="text-[11px] text-slate-500">Active hiring workflows</div>
          </CardContent>
        </Card>

        <Card className="border-t-2 border-t-[#06B6D4]">
          <CardContent className="p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Saved Roles</span>
              <span className="w-8 h-8 rounded-lg bg-[#06B6D4]/10 text-[#06B6D4] flex items-center justify-center">
                <Bookmark className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {savedJobIds.length}
            </div>
            <div className="text-[11px] text-slate-500">Bookmarked opportunities</div>
          </CardContent>
        </Card>

        <Card className="border-t-2 border-t-[#EC4899]">
          <CardContent className="p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
              <span>Analyzed Repos</span>
              <span className="w-8 h-8 rounded-lg bg-[#EC4899]/10 text-[#EC4899] flex items-center justify-center">
                <Code2 className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              {portfolioAnalyses.length}
            </div>
            <div className="text-[11px] text-slate-500">Audited GitHub projects</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          {/* Recommended Roles */}
          <Card>
            <CardHeader className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#4361EE]" />
                  Top Matched Roles
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ranked by deterministic skill and experience compatibility.
                </p>
              </div>
              <Link
                href="/jobs"
                className="text-xs font-semibold text-[#4361EE] hover:text-[#7B2FF7] flex items-center gap-1 transition-colors"
              >
                View All ({jobs.length}) <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </CardHeader>

            <CardContent className="space-y-4">
              {topRecommendedJobs.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No active roles available"
                  description="Check back soon for new engineering openings."
                />
              ) : (
                topRecommendedJobs.map(({ job, score, breakdown }) => (
                  <div
                    key={job.id}
                    className="p-5 rounded-xl border border-slate-200/80 hover:border-[#4361EE]/40 hover:bg-[#F8F7FF]/50 transition-all duration-150 bg-white"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                            {job.title}
                          </h3>
                          <RemoteBadge policy={job.remote_policy} />
                        </div>
                        <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                          <span className="font-medium text-slate-700">{job.company_name}</span>
                          <span>·</span>
                          <span>{job.location}</span>
                          {job.salary_range && (
                            <>
                              <span>·</span>
                              <span className="text-slate-700 font-semibold">{job.salary_range}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 self-start sm:self-auto bg-[#F8F7FF] px-3.5 py-2 rounded-xl border border-[#4361EE]/20">
                        <div className="text-right">
                          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                            Match
                          </div>
                          <div className="text-lg font-extrabold bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] bg-clip-text text-transparent leading-none tabular-nums">
                            {score}%
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            score >= 85
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-cyan-100 text-cyan-800'
                          }`}
                        >
                          {score >= 85 ? 'Strong' : 'Fit'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        {breakdown.matched_required_skills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200"
                          >
                            {s}
                          </span>
                        ))}
                        {breakdown.missing_required_skills.length > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-pink-50 text-[#EC4899] text-xs font-medium border border-pink-200">
                            Gap: {breakdown.missing_required_skills[0]}
                          </span>
                        )}
                      </div>

                      <Link
                        href="/jobs"
                        className="text-xs font-semibold text-[#4361EE] hover:text-[#7B2FF7] inline-flex items-center gap-1"
                      >
                        Inspect <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Recent Applications */}
          <Card>
            <CardHeader>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#7B2FF7]" />
                Recent Application Activity ({userApplications.length})
              </h2>
            </CardHeader>

            <CardContent>
              {userApplications.length === 0 ? (
                <EmptyState
                  icon={Briefcase}
                  title="No applications submitted yet"
                  description="Explore open roles and submit an application with your verified portfolio."
                  action={
                    <Link
                      href="/jobs"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white text-xs font-semibold"
                    >
                      Browse Jobs
                    </Link>
                  }
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {userApplications.map((app) => {
                    const job = jobs.find((j) => j.id === app.job_id);
                    return (
                      <div
                        key={app.id}
                        className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="font-semibold text-slate-900 text-sm">
                            {job?.title || 'Job Application'}
                          </div>
                          <div className="text-xs text-slate-500">
                            {job?.company_name || 'Company'} · Applied{' '}
                            {new Date(app.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-semibold text-[#4361EE] tabular-nums">
                            {app.match_score}% match
                          </span>
                          <StageBadge stage={app.status} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#4361EE]" />
                Verified Skills
              </h2>
              <Link href="/analyzer" className="text-xs font-semibold text-[#7B2FF7] hover:underline">
                + Analyze
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {verifiedSkills.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Submit a public GitHub repository to verify technical skills.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {verifiedSkills.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#4361EE]/10 text-[#4361EE] border border-[#4361EE]/20"
                    >
                      <span>{s.skill_name}</span>
                      <span className="text-[10px] font-bold">
                        {Math.round(s.confidence * 100)}%
                      </span>
                    </span>
                  ))}
                </div>
              )}

              {selfReportedSkills.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Self-Reported ({selfReportedSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selfReportedSkills.map((s) => (
                      <span
                        key={s.id}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-pink-50 text-[#EC4899] border border-pink-200"
                      >
                        {s.skill_name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="bg-gradient-to-br from-[#7B2FF7] via-[#5B21B6] to-[#EC4899] text-white rounded-2xl p-6 shadow-[0_8px_24px_rgba(123,47,247,0.22)] space-y-4">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center text-white border border-white/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Career Advisor</h3>
              <p className="text-xs text-pink-100 mt-1 leading-relaxed">
                Get role transition recommendations backed by O*NET occupational standards.
              </p>
            </div>
            <Link
              href="/advisor"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#5B21B6] font-semibold text-xs hover:bg-slate-100 transition-colors shadow-sm"
            >
              Ask Career Advisor
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <Card>
            <CardHeader className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#06B6D4]" />
                Learning Path
              </h3>
              <Link href="/roadmap" className="text-xs font-semibold text-[#06B6D4] hover:underline">
                View All
              </Link>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {prioritizedResources.map((res) => {
                const status = learningProgress[res.id] || 'not_started';
                return (
                  <div
                    key={res.id}
                    className="p-2.5 rounded-xl bg-[#F8F7FF] border border-slate-200/80 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="font-medium text-slate-800 truncate">{res.title}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                        status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : status === 'in_progress'
                          ? 'bg-cyan-100 text-cyan-800'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {status === 'completed'
                        ? 'Completed'
                        : status === 'in_progress'
                        ? 'In Progress'
                        : 'Not Started'}
                    </span>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
