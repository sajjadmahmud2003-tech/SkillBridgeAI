'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { rankJobsForCandidate } from '@/lib/matching';
import { StageBadge, RemoteBadge } from '@/components/ui/Badge';
import {
  Sparkles,
  Code2,
  BookOpen,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Briefcase,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Summary Header */}
      <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-8 border border-slate-800 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800 text-cyan-300 border border-slate-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              Candidate Workspace
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, {currentUser.full_name}
            </h1>
            <p className="text-slate-300 text-sm max-w-xl">
              {currentUser.headline || 'Manage verified portfolio skills, job matches, and application progress.'}
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 min-w-[240px]">
            <div className="flex items-center justify-between text-xs font-semibold mb-2">
              <span className="text-slate-300">Profile Readiness</span>
              <span className="text-cyan-400 font-bold">{completionScore}%</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${completionScore}%` }}
              />
            </div>
            <div className="mt-2.5 text-[11px] text-slate-400 flex items-center justify-between">
              <span>{verifiedSkills.length} Verified Skills</span>
              <Link href="/profile" className="text-cyan-400 hover:underline font-medium">
                Edit Profile
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
          <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-800">
            <div className="text-2xl font-bold text-white">{verifiedSkills.length}</div>
            <div className="text-xs text-slate-400 mt-0.5">Verified Skills</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-800">
            <div className="text-2xl font-bold text-blue-400">{userApplications.length}</div>
            <div className="text-xs text-slate-400 mt-0.5">Active Applications</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-800">
            <div className="text-2xl font-bold text-cyan-400">{savedJobIds.length}</div>
            <div className="text-xs text-slate-400 mt-0.5">Saved Roles</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-800">
            <div className="text-2xl font-bold text-emerald-400">{portfolioAnalyses.length}</div>
            <div className="text-xs text-slate-400 mt-0.5">Analyzed Repos</div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Top Matches */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Recommended Roles
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ranked by deterministic skill and experience compatibility.
                </p>
              </div>
              <Link
                href="/jobs"
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                View All ({jobs.length}) <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {topRecommendedJobs.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No active roles are available right now.
              </div>
            ) : (
              <div className="space-y-4">
                {topRecommendedJobs.map(({ job, score, breakdown }) => (
                  <div
                    key={job.id}
                    className="p-5 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors bg-white"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-slate-900 text-base">{job.title}</h3>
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

                      <div className="flex items-center gap-2.5 self-start sm:self-auto bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
                        <div className="text-right">
                          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                            Match
                          </div>
                          <div className="text-xl font-bold text-slate-900 leading-none">{score}%</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            score >= 85
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {score >= 85 ? 'Strong' : 'Fit'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className="text-xs text-slate-400 font-medium mr-1">Matched:</span>
                        {breakdown.matched_required_skills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200"
                          >
                            {s}
                          </span>
                        ))}
                        {breakdown.missing_required_skills.length > 0 && (
                          <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-xs font-medium border border-amber-200">
                            Gap: {breakdown.missing_required_skills[0]}
                          </span>
                        )}
                      </div>

                      <Link
                        href="/jobs"
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
                      >
                        View Details <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Applications */}
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-slate-700" />
                  Applications ({userApplications.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Current status across your submitted job applications.
                </p>
              </div>
            </div>

            {userApplications.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <p className="text-slate-500 text-xs">
                  You have not submitted any applications yet.
                </p>
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  Browse open roles <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {userApplications.map((app) => {
                  const job = jobs.find((j) => j.id === app.job_id);
                  return (
                    <div
                      key={app.id}
                      className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50"
                    >
                      <div className="space-y-1">
                        <div className="font-bold text-slate-900 text-sm">
                          {job?.title || 'Job Application'}
                        </div>
                        <div className="text-xs text-slate-500">
                          {job?.company_name || 'Company'} · Applied{' '}
                          {new Date(app.created_at).toLocaleDateString()}
                        </div>
                        {app.notes && (
                          <div className="text-xs text-slate-600 bg-white p-2 rounded border border-slate-200 mt-1">
                            {app.notes}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <StageBadge stage={app.status} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-8">
          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Code2 className="w-5 h-5 text-blue-600" />
                Skills Overview
              </h2>
              <Link href="/analyzer" className="text-xs font-semibold text-blue-600 hover:underline">
                Analyze Repo
              </Link>
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                Portfolio-Supported ({verifiedSkills.length})
              </div>
              {verifiedSkills.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Run a GitHub repository analysis to verify skills.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {verifiedSkills.map((s) => (
                    <div
                      key={s.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"
                    >
                      <span>{s.skill_name}</span>
                      <span className="text-[10px] bg-blue-100 text-blue-800 px-1 rounded font-semibold">
                        {Math.round(s.confidence * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selfReportedSkills.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Self-Reported ({selfReportedSkills.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {selfReportedSkills.map((s) => (
                    <div
                      key={s.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                    >
                      <span>{s.skill_name}</span>
                      <span className="text-[10px] text-amber-700 font-medium">Unverified</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900 text-white rounded-xl p-6 border border-slate-800 space-y-4">
            <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-cyan-400 border border-slate-700">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Career Advisor</h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Get structured guidance grounded in O*NET occupational standards and architecture guides.
              </p>
            </div>
            <Link
              href="/advisor"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white text-slate-900 font-semibold text-xs hover:bg-slate-100 transition-colors"
            >
              Open Career Advisor
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-600" />
                Learning Progress
              </h3>
              <Link href="/roadmap" className="text-xs font-semibold text-blue-600 hover:underline">
                View All
              </Link>
            </div>
            <p className="text-xs text-slate-600">
              Recommended courses for{' '}
              <strong>{currentUser.target_roles[0] || 'your target role'}</strong>.
            </p>
            <div className="space-y-2 text-xs">
              {prioritizedResources.map((res) => {
                const status = learningProgress[res.id] || 'not_started';
                return (
                  <div
                    key={res.id}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-slate-800 truncate">{res.title}</span>
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                        status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : status === 'in_progress'
                          ? 'bg-blue-100 text-blue-800'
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
