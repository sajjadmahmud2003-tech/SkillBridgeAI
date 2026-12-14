'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/Toast';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { ScoreRing } from '@/components/ui/ScoreRing';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  Unlock,
  Circle,
} from 'lucide-react';

export default function LearningRoadmapPage() {
  const {
    candidateSkills,
    jobs,
    learningResources,
    learningProgress,
    updateLearningStatus,
  } = useApp();
  const { toast } = useToast();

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
    if (candidateSkillNames.has(s.skill_name.toLowerCase())) acquiredSkills.push(s.skill_name);
    else highPriorityGaps.push(s.skill_name);
  }
  for (const s of preferredSkills) {
    if (candidateSkillNames.has(s.skill_name.toLowerCase())) acquiredSkills.push(s.skill_name);
    else mediumPriorityGaps.push(s.skill_name);
  }

  const totalSkillsCount = Math.max(1, requiredSkills.length + preferredSkills.length);
  const coveragePct = Math.round((acquiredSkills.length / totalSkillsCount) * 100);

  const handleStatusChange = (
    resourceId: string,
    title: string,
    nextStatus: 'not_started' | 'in_progress' | 'completed'
  ) => {
    updateLearningStatus(resourceId, nextStatus);
    if (nextStatus === 'completed') {
      toast({
        title: 'Milestone unlocked',
        description: `Completed "${title}"`,
        variant: 'success',
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header + Target Selector */}
      <SpotlightCard className="p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2.5 flex-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-elevated border border-hairline font-mono text-[11px] text-accent-cyan">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Skill Gap Timeline</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink-primary">
            Learning Roadmap
          </h1>
          {jobs.length > 0 && (
            <select
              value={benchmarkJob?.id || ''}
              onChange={(e) => setSelectedJobId(e.target.value)}
              aria-label="Select benchmark role"
              className="w-full max-w-md px-3.5 py-2 rounded-xl bg-base border border-hairline text-xs font-medium text-ink-primary focus:outline-none focus:border-accent-cyan/60"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.company_name}
                </option>
              ))}
            </select>
          )}
        </div>

        <ScoreRing score={coveragePct} size={88} label="Readiness" />
      </SpotlightCard>

      {/* Gap Summary Chips */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-card bg-surface border border-hairline p-5 space-y-2.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan">
            Verified ({acquiredSkills.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {acquiredSkills.map((s) => (
              <span
                key={s}
                className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/25 font-mono text-[11px] text-accent-cyan"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-card bg-surface border border-hairline p-5 space-y-2.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
            Required Gaps ({highPriorityGaps.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {highPriorityGaps.map((s) => (
              <span
                key={s}
                className="px-2 py-0.5 rounded bg-elevated border border-hairline font-mono text-[11px] text-ink-secondary"
              >
                {s}
              </span>
            ))}
            {highPriorityGaps.length === 0 && (
              <span className="font-mono text-xs text-accent-cyan">All required skills met</span>
            )}
          </div>
        </div>

        <div className="rounded-card bg-surface border border-hairline p-5 space-y-2.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            Preferred ({mediumPriorityGaps.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {mediumPriorityGaps.map((s) => (
              <span
                key={s}
                className="px-2 py-0.5 rounded bg-elevated border border-hairline font-mono text-[11px] text-ink-muted"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Vertical Timeline */}
      <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-[11px] sm:before:left-[15px] before:top-3 before:bottom-3 before:w-[1px] before:bg-hairline">
        {learningResources.map((resource, idx) => {
          const status = learningProgress[resource.id] || 'not_started';
          const isCompleted = status === 'completed';
          const isInProgress = status === 'in_progress';

          return (
            <motion.div
              key={resource.id}
              layout
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.05 }}
              className="relative"
            >
              {/* Timeline Node */}
              <motion.div
                animate={isCompleted ? { scale: [1, 1.25, 1] } : {}}
                transition={{ duration: 0.35 }}
                className={`absolute -left-6 sm:-left-8 top-5 w-6 h-6 rounded-full border flex items-center justify-center bg-base ${
                  isCompleted
                    ? 'border-accent-cyan text-accent-cyan shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                    : isInProgress
                    ? 'border-accent-indigo text-indigo-300'
                    : 'border-hairline text-ink-muted'
                }`}
              >
                {isCompleted ? (
                  <Unlock className="w-3 h-3" />
                ) : isInProgress ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <Circle className="w-2.5 h-2.5" />
                )}
              </motion.div>

              <SpotlightCard
                className={`p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isCompleted ? 'border-accent-cyan/35' : ''
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[10px] text-ink-muted">
                      STEP 0{idx + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-ink-primary">{resource.title}</h3>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-elevated border border-hairline text-ink-secondary capitalize">
                      {resource.difficulty}
                    </span>
                  </div>

                  <div className="font-mono text-[11px] text-ink-muted flex flex-wrap items-center gap-3">
                    <span className="text-ink-secondary">{resource.provider}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-accent-cyan" /> {resource.duration_hours}h est.
                    </span>
                    <span>·</span>
                    <span>{resource.is_free ? 'Free' : 'Paid'}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {resource.skills_covered.map((sk) => (
                      <span
                        key={sk}
                        className="px-2 py-0.5 rounded bg-base border border-hairline font-mono text-[10px] text-ink-secondary"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <select
                    value={status}
                    onChange={(e) =>
                      handleStatusChange(
                        resource.id,
                        resource.title,
                        e.target.value as 'not_started' | 'in_progress' | 'completed'
                      )
                    }
                    aria-label={`Milestone status for ${resource.title}`}
                    className={`px-3 py-1.5 rounded-lg font-mono text-xs border focus:outline-none ${
                      isCompleted
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-accent-cyan'
                        : isInProgress
                        ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300'
                        : 'bg-base border-hairline text-ink-secondary'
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
                    className="p-2 rounded-lg bg-elevated border border-hairline text-ink-secondary hover:text-accent-cyan transition-colors"
                    aria-label={`Open ${resource.title}`}
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
