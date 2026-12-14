'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import {
  BookOpen,
  Target,
  CheckCircle2,
  Clock,
  Star,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';

export default function LearningRoadmapPage() {
  const {
    candidateSkills,
    jobs,
    learningResources,
    learningProgress,
    updateLearningStatus,
  } = useApp();

  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || '');

  useEffect(() => {
    if (!selectedJobId && jobs.length > 0) {
      setSelectedJobId(jobs[0].id);
    }
  }, [jobs, selectedJobId]);

  const benchmarkJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];

  const candidateSkillNames = new Set(
    candidateSkills
      .filter((s) => s.verification_level !== 'Self-Reported')
      .map((s) => s.skill_name.toLowerCase())
  );

  const requiredSkills = benchmarkJob ? benchmarkJob.skills.filter((s) => s.is_required) : [];
  const preferredSkills = benchmarkJob ? benchmarkJob.skills.filter((s) => !s.is_required) : [];

  const acquiredSkills: string[] = [];
  const highPriorityGaps: string[] = [];
  const mediumPriorityGaps: string[] = [];

  for (const s of requiredSkills) {
    if (candidateSkillNames.has(s.skill_name.toLowerCase())) {
      acquiredSkills.push(s.skill_name);
    } else {
      highPriorityGaps.push(s.skill_name);
    }
  }

  for (const s of preferredSkills) {
    if (candidateSkillNames.has(s.skill_name.toLowerCase())) {
      acquiredSkills.push(s.skill_name);
    } else {
      mediumPriorityGaps.push(s.skill_name);
    }
  }

  const totalSkillsCount = Math.max(1, requiredSkills.length + preferredSkills.length);
  const coveragePct = Math.round((acquiredSkills.length / totalSkillsCount) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Green & Cyan Identity Header */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-[#06B6D4] text-white p-6 sm:p-8 shadow-[0_10px_28px_rgba(6,182,212,0.2)] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 w-52 h-52 rounded-full bg-white/15 blur-2xl" />
        <div className="space-y-2 flex-1 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/20">
            <BookOpen className="w-3.5 h-3.5" />
            Learning Roadmap
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Skill Gap Analysis &amp; Learning Pathway
          </h1>
          {jobs.length > 0 ? (
            <div className="pt-1">
              <select
                value={benchmarkJob?.id || ''}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="w-full max-w-md px-3.5 py-2 rounded-xl bg-white/15 border border-white/25 text-xs sm:text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-white/40 [&>option]:text-slate-900"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} — {job.company_name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-xs text-emerald-50">No active roles available</p>
          )}
        </div>

        <div className="relative z-10 flex items-center gap-4 bg-white/15 backdrop-blur-md px-5 py-3.5 rounded-xl border border-white/20 shrink-0">
          <div>
            <div className="text-[10px] text-emerald-100 font-semibold uppercase tracking-wider">
              Role Readiness
            </div>
            <div className="text-2xl font-extrabold text-white tabular-nums">{coveragePct}%</div>
          </div>
          <div className="text-xs text-emerald-50 border-l border-white/25 pl-4 space-y-0.5">
            <div>{acquiredSkills.length} Verified</div>
            <div>{highPriorityGaps.length} Required Gaps</div>
          </div>
        </div>
      </div>

      {/* Skill Gap Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-emerald-200/80 shadow-[0_2px_12px_rgba(16,185,129,0.05)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Verified Skills ({acquiredSkills.length})
            </h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-md border border-emerald-200">
              Verified
            </span>
          </div>
          <div className="space-y-2">
            {acquiredSkills.map((s) => (
              <div
                key={s}
                className="p-2.5 rounded-xl bg-emerald-50/70 text-emerald-800 text-xs font-medium border border-emerald-200 flex items-center justify-between"
              >
                <span>{s}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              </div>
            ))}
            {acquiredSkills.length === 0 && (
              <div className="text-xs text-slate-500 p-2">
                No verified skills match this role yet.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-pink-200/80 shadow-[0_2px_12px_rgba(236,72,153,0.05)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-[#EC4899]" />
              High-Priority Gaps ({highPriorityGaps.length})
            </h3>
            <span className="text-[10px] bg-pink-50 text-[#EC4899] font-semibold px-2 py-0.5 rounded-md border border-pink-200">
              Required
            </span>
          </div>
          <div className="space-y-2">
            {highPriorityGaps.map((s) => (
              <div
                key={s}
                className="p-2.5 rounded-xl bg-pink-50/70 text-[#EC4899] text-xs font-medium border border-pink-200 flex items-center justify-between"
              >
                <span>{s}</span>
                <span className="text-[10px] font-semibold">Required</span>
              </div>
            ))}
            {highPriorityGaps.length === 0 && (
              <div className="text-xs text-emerald-600 font-medium p-2">
                All required skills are verified.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#06B6D4]/25 shadow-[0_2px_12px_rgba(6,182,212,0.05)] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Target className="w-4 h-4 text-[#06B6D4]" />
              Secondary Skills ({mediumPriorityGaps.length})
            </h3>
            <span className="text-[10px] bg-cyan-50 text-[#06B6D4] font-semibold px-2 py-0.5 rounded-md border border-cyan-200">
              Preferred
            </span>
          </div>
          <div className="space-y-2">
            {mediumPriorityGaps.map((s) => (
              <div
                key={s}
                className="p-2.5 rounded-xl bg-cyan-50/70 text-cyan-800 text-xs font-medium border border-cyan-200 flex items-center justify-between"
              >
                <span>{s}</span>
                <span className="text-[10px] text-[#06B6D4] font-semibold">Preferred</span>
              </div>
            ))}
            {mediumPriorityGaps.length === 0 && (
              <div className="text-xs text-slate-500 p-2">No remaining preferred skill gaps.</div>
            )}
          </div>
        </div>
      </div>

      {/* Curated Resources */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_2px_12px_rgba(6,182,212,0.05)] space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Recommended Learning Resources</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Track your completion progress across technical courses aligned with active engineering roles.
          </p>
        </div>

        <div className="space-y-4">
          {learningResources.map((resource) => {
            const currentStatus = learningProgress[resource.id] || 'not_started';

            return (
              <div
                key={resource.id}
                className="p-5 rounded-xl border border-slate-200/80 hover:border-[#06B6D4]/40 bg-[#F8F7FF]/50 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h4 className="font-bold text-slate-900 text-sm">{resource.title}</h4>
                    <span className="text-[10px] bg-slate-200/80 text-slate-700 font-semibold px-2 py-0.5 rounded-md capitalize">
                      {resource.difficulty}
                    </span>
                    {resource.is_free && (
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold px-2 py-0.5 rounded-md">
                        Free
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                    <span className="font-medium text-slate-700">{resource.provider}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#06B6D4]" /> {resource.duration_hours} hours
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-500 fill-current" /> {resource.rating}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {resource.skills_covered.map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] text-slate-600 font-medium"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
                  <select
                    value={currentStatus}
                    onChange={(e) =>
                      updateLearningStatus(
                        resource.id,
                        e.target.value as 'not_started' | 'in_progress' | 'completed'
                      )
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      currentStatus === 'completed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : currentStatus === 'in_progress'
                        ? 'bg-cyan-50 text-cyan-800 border-[#06B6D4]/40'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    <option value="not_started">Not Started</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>

                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl text-slate-500 hover:text-[#06B6D4] hover:bg-cyan-50 transition-colors"
                    title="Open course resource"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
