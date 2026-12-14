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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
          <BookOpen className="w-3.5 h-3.5 text-emerald-600" />
          Learning Roadmap
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Skill Gap Analysis &amp; Learning Pathway
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Compare your verified repository skills against target engineering roles and track learning progress over time.
        </p>
      </div>

      {/* Target Role Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-8 border border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Target Role Benchmark
          </label>
          {jobs.length > 0 ? (
            <select
              value={benchmarkJob?.id || ''}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full max-w-md px-3.5 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm font-semibold text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.company_name}
                </option>
              ))}
            </select>
          ) : (
            <h2 className="text-xl font-bold">No active roles available</h2>
          )}
          <p className="text-xs text-slate-400">
            Select any open role to inspect required vs. verified competencies.
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-800 px-5 py-3.5 rounded-lg border border-slate-700 shrink-0">
          <div>
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              Role Readiness
            </div>
            <div className="text-2xl font-bold text-emerald-400">{coveragePct}%</div>
          </div>
          <div className="text-xs text-slate-300 border-l border-slate-700 pl-4 space-y-0.5">
            <div>{acquiredSkills.length} Verified</div>
            <div>{highPriorityGaps.length} Required Gaps</div>
          </div>
        </div>
      </div>

      {/* Skill Gap Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Verified Skills ({acquiredSkills.length})
            </h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-semibold px-2 py-0.5 rounded border border-emerald-200">
              Verified
            </span>
          </div>
          <div className="space-y-2">
            {acquiredSkills.map((s) => (
              <div
                key={s}
                className="p-2.5 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200 flex items-center justify-between"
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

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              High-Priority Gaps ({highPriorityGaps.length})
            </h3>
            <span className="text-[10px] bg-amber-50 text-amber-800 font-semibold px-2 py-0.5 rounded border border-amber-200">
              Required
            </span>
          </div>
          <div className="space-y-2">
            {highPriorityGaps.map((s) => (
              <div
                key={s}
                className="p-2.5 rounded-lg bg-amber-50 text-amber-800 text-xs font-medium border border-amber-200 flex items-center justify-between"
              >
                <span>{s}</span>
                <span className="text-[10px] text-amber-700 font-semibold">Required</span>
              </div>
            ))}
            {highPriorityGaps.length === 0 && (
              <div className="text-xs text-emerald-600 font-medium p-2">
                All required skills are verified.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Target className="w-4 h-4 text-blue-600" />
              Secondary Skills ({mediumPriorityGaps.length})
            </h3>
            <span className="text-[10px] bg-blue-50 text-blue-800 font-semibold px-2 py-0.5 rounded border border-blue-200">
              Preferred
            </span>
          </div>
          <div className="space-y-2">
            {mediumPriorityGaps.map((s) => (
              <div
                key={s}
                className="p-2.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium border border-blue-200 flex items-center justify-between"
              >
                <span>{s}</span>
                <span className="text-[10px] text-blue-600 font-semibold">Preferred</span>
              </div>
            ))}
            {mediumPriorityGaps.length === 0 && (
              <div className="text-xs text-slate-500 p-2">
                No remaining preferred skill gaps.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Curated Resources */}
      <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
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
                className="p-5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h4 className="font-bold text-slate-900 text-sm">{resource.title}</h4>
                    <span className="text-[10px] bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded capitalize">
                      {resource.difficulty}
                    </span>
                    {resource.is_free && (
                      <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold px-2 py-0.5 rounded">
                        Free
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3">
                    <span className="font-medium text-slate-700">{resource.provider}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {resource.duration_hours} hours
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
                        className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] text-slate-600 font-medium"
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
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      currentStatus === 'completed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : currentStatus === 'in_progress'
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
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
                    className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-200/60 transition-colors"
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
