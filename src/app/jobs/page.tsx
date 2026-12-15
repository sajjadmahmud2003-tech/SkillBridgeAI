'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/Toast';
import { calculateJobMatch } from '@/lib/matching';
import { RemoteBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { EmptyState } from '@/components/ui/EmptyState';
import { Job, MatchResult } from '@/types';
import {
  Compass,
  Search,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  Send,
  SlidersHorizontal,
} from 'lucide-react';

export default function JobsPage() {
  const {
    jobs,
    candidateSkills,
    currentUser,
    savedJobIds,
    toggleSaveJob,
    applications,
    submitApplication,
    authUserId,
    isDemoMode,
  } = useApp();
  const { toast } = useToast();
  const canMatch = Boolean(authUserId || isDemoMode);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRemote, setSelectedRemote] = useState<string>('all');
  const [selectedSkillFilter, setSelectedSkillFilter] = useState<string>('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [inspectingJobMatch, setInspectingJobMatch] = useState<MatchResult | null>(null);
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const [applicationNotes, setApplicationNotes] = useState('');

  const visibleJobs = jobs.filter((job) => job.is_active && (isDemoMode || !job.is_demo));

  const allJobSkills = Array.from(
    new Set(visibleJobs.flatMap((j) => j.skills.map((s) => s.skill_name)))
  ).sort();

  const filteredJobs = visibleJobs.filter((job) => {
    if (showSavedOnly && !savedJobIds.includes(job.id)) return false;

    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRemote = selectedRemote === 'all' || job.remote_policy === selectedRemote;

    const matchesSkill =
      selectedSkillFilter === 'all' ||
      job.skills.some((s) => s.skill_name.toLowerCase() === selectedSkillFilter.toLowerCase());

    return matchesSearch && matchesRemote && matchesSkill;
  });

  const matchedJobsList: MatchResult[] = filteredJobs
    .map((job) => calculateJobMatch(job, candidateSkills, currentUser.experience_years))
    .sort((a, b) => b.score - a.score);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedRemote('all');
    setSelectedSkillFilter('all');
    setShowSavedOnly(false);
  };

  const handleBookmark = (jobId: string, title: string) => {
    if (!canMatch) {
      toast({
        title: 'Sign in required',
        description: 'Sign in to bookmark roles and track applications.',
        variant: 'info',
      });
      return;
    }
    const wasSaved = savedJobIds.includes(jobId);
    toggleSaveJob(jobId);
    toast({
      title: wasSaved ? 'Removed from saved roles' : 'Saved to bookmarks',
      description: title,
      variant: 'info',
    });
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob || !canMatch) return;
    const match = calculateJobMatch(applyingJob, candidateSkills, currentUser.experience_years);
    submitApplication(applyingJob.id, applicationNotes, {
      score: match.score,
      breakdown: match.breakdown,
    });
    toast({
      title: 'Application submitted',
      description: `${applyingJob.title} · ${match.score}% compatibility`,
      variant: 'success',
    });
    setApplyingJob(null);
    setApplicationNotes('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-elevated border border-hairline font-mono text-[11px] text-accent-cyan">
          <Compass className="w-3.5 h-3.5" />
          <span>Deterministic Role Matching</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-primary">Job Marketplace</h1>
        <p className="text-sm text-ink-secondary max-w-2xl">
          Roles ranked by verified skill overlap, portfolio evidence tier, and experience alignment.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-card bg-surface border border-hairline p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search role, company, or technology..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-base border border-hairline text-xs sm:text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent-cyan/60"
            />
          </div>

          <select
            value={selectedRemote}
            onChange={(e) => setSelectedRemote(e.target.value)}
            aria-label="Filter by work mode"
            className="px-3 py-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
          >
            <option value="all">All work modes</option>
            <option value="remote">Global Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">Onsite</option>
          </select>

          <select
            value={selectedSkillFilter}
            onChange={(e) => setSelectedSkillFilter(e.target.value)}
            aria-label="Filter by required or preferred skill"
            className="px-3 py-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
          >
            <option value="all">All skills</option>
            {allJobSkills.map((sk) => (
              <option key={sk} value={sk}>
                {sk}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors shrink-0 ${
              showSavedOnly
                ? 'bg-accent-cyan/15 border-accent-cyan/40 text-accent-cyan'
                : 'bg-base border-hairline text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({savedJobIds.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-hairline font-mono text-[11px] text-ink-muted">
          <span>
            {matchedJobsList.length} {matchedJobsList.length === 1 ? 'role' : 'roles'} matched
          </span>
          {currentUser.role === 'candidate' && (
            <span>
              Profile: {currentUser.full_name} · {currentUser.experience_years} yrs exp
            </span>
          )}
        </div>
      </div>

      {/* Job Cards */}
      {matchedJobsList.length === 0 ? (
        <EmptyState
          icon={SlidersHorizontal}
          title="No matching roles found"
          description="Try clearing your search query or adjusting work-mode and skill filters."
          action={
            <Button type="button" variant="outline" onClick={resetFilters}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {matchedJobsList.map(({ job, score, breakdown }) => {
              const isSaved = savedJobIds.includes(job.id);
              const application = applications.find(
                (a) => a.job_id === job.id && a.candidate_id === currentUser.id
              );
              const hasApplied = Boolean(application);

              return (
                <motion.div
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <SpotlightCard className="p-6 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h2 className="text-base sm:text-lg font-bold text-ink-primary tracking-tight">
                            {job.title}
                          </h2>
                          <RemoteBadge policy={job.remote_policy} />
                        </div>
                        <div className="font-mono text-xs text-ink-secondary flex flex-wrap items-center gap-2.5">
                          <span className="text-ink-primary font-medium">{job.company_name}</span>
                          <span className="text-ink-muted">·</span>
                          <span>{job.location}</span>
                          {job.salary_range && (
                            <>
                              <span className="text-ink-muted">·</span>
                              <span className="text-accent-cyan">{job.salary_range}</span>
                            </>
                          )}
                          <span className="text-ink-muted">·</span>
                          <span>Min {job.min_experience_years}y exp</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 self-start lg:self-center">
                        {canMatch ? (
                          <button
                            type="button"
                            onClick={() => setInspectingJobMatch({ job, score, breakdown })}
                            className="rounded-xl p-1 hover:bg-elevated transition-colors"
                            aria-label={`Inspect match score for ${job.title}`}
                          >
                            <ScoreRing score={score} size={64} strokeWidth={5} />
                          </button>
                        ) : (
                          <span className="px-2.5 py-1.5 rounded-lg bg-elevated border border-hairline font-mono text-[10px] text-ink-muted">
                            Sign in to score
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => handleBookmark(job.id, job.title)}
                          className={`p-2.5 rounded-xl border transition-colors ${
                            isSaved
                              ? 'bg-accent-cyan/15 border-accent-cyan/40 text-accent-cyan'
                              : 'bg-elevated border-hairline text-ink-muted hover:text-ink-primary'
                          }`}
                          aria-label={isSaved ? 'Remove bookmark' : 'Bookmark job'}
                        >
                          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                        </button>

                        <Button
                          type="button"
                          variant={hasApplied ? 'secondary' : 'primary'}
                          disabled={hasApplied}
                          onClick={() => {
                            if (!canMatch) {
                              toast({
                                title: 'Sign in required',
                                description: 'Sign in as a candidate to apply for roles.',
                                variant: 'info',
                              });
                              return;
                            }
                            setApplyingJob(job);
                          }}
                        >
                          {hasApplied ? `Applied (${application?.status})` : 'Apply'}
                        </Button>
                      </div>
                    </div>

                    {/* Why you match */}
                    <div className="p-3 rounded-xl bg-base/80 border border-hairline text-xs text-ink-secondary leading-relaxed">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan mr-2">
                        Why you match
                      </span>
                      {breakdown.explanation}
                    </div>

                    {/* Matched vs Missing chips */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {breakdown.matched_required_skills.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-cyan-500/10 text-accent-cyan border border-cyan-500/25 font-mono text-[11px]"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {s}
                          </span>
                        ))}
                        {breakdown.missing_required_skills.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-elevated text-ink-muted border border-hairline font-mono text-[11px]"
                          >
                            <AlertCircle className="w-3 h-3 text-amber-400" />
                            {s}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setInspectingJobMatch({ job, score, breakdown })}
                        className="font-mono text-xs text-accent-cyan hover:underline"
                      >
                        Inspect breakdown →
                      </button>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Breakdown Modal */}
      {inspectingJobMatch && (
        <Modal
          isOpen={Boolean(inspectingJobMatch)}
          onClose={() => setInspectingJobMatch(null)}
          title={`Match Breakdown · ${inspectingJobMatch.job.title}`}
          maxWidth="xl"
        >
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-elevated border border-hairline flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan">
                  Deterministic Compatibility
                </div>
                <div className="text-2xl font-bold font-mono text-ink-primary mt-0.5">
                  {inspectingJobMatch.score} / 100
                </div>
              </div>
              <div className="text-right font-mono text-xs text-ink-secondary">
                <div className="text-ink-primary font-semibold">
                  {inspectingJobMatch.job.company_name}
                </div>
                <div>{inspectingJobMatch.job.location}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-base border border-hairline font-mono text-xs space-y-1.5 text-ink-secondary">
              <div className="flex justify-between">
                <span>Required Skills (55%)</span>
                <span className="text-accent-cyan">
                  {inspectingJobMatch.breakdown.required_skills_match_ratio}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Portfolio Evidence (25%)</span>
                <span className="text-accent-cyan">
                  {inspectingJobMatch.breakdown.portfolio_evidence_multiplier}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Preferred Skills (15%)</span>
                <span className="text-accent-cyan">
                  {inspectingJobMatch.breakdown.preferred_skills_match_ratio}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Experience Alignment (5%)</span>
                <span className="text-accent-cyan">
                  {inspectingJobMatch.breakdown.experience_alignment_score}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="font-mono text-[11px] uppercase tracking-wider text-accent-cyan">
                  Matched ({inspectingJobMatch.breakdown.matched_required_skills.length})
                </div>
                <div className="space-y-1">
                  {inspectingJobMatch.breakdown.matched_required_skills.map((s) => (
                    <div
                      key={s}
                      className="px-3 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-xs font-mono text-accent-cyan"
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[11px] uppercase tracking-wider text-amber-400">
                  Missing ({inspectingJobMatch.breakdown.missing_required_skills.length})
                </div>
                <div className="space-y-1">
                  {inspectingJobMatch.breakdown.missing_required_skills.map((s) => (
                    <div
                      key={s}
                      className="px-3 py-2 rounded-lg bg-elevated border border-hairline text-xs font-mono text-ink-secondary"
                    >
                      {s}
                    </div>
                  ))}
                  {inspectingJobMatch.breakdown.missing_required_skills.length === 0 && (
                    <div className="text-xs text-accent-cyan font-mono">
                      All required skills met
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Apply Modal */}
      {applyingJob && (
        <Modal
          isOpen={Boolean(applyingJob)}
          onClose={() => setApplyingJob(null)}
          title={`Apply · ${applyingJob.title}`}
          maxWidth="md"
        >
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-elevated border border-hairline text-xs space-y-1 text-ink-secondary">
              <div>
                Company: <strong className="text-ink-primary">{applyingJob.company_name}</strong>
              </div>
              <div>
                Location: <strong className="text-ink-primary">{applyingJob.location}</strong>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
                Cover Note (Optional)
              </label>
              <textarea
                rows={3}
                value={applicationNotes}
                onChange={(e) => setApplicationNotes(e.target.value)}
                placeholder="Highlight relevant repository implementations..."
                className="w-full p-3 rounded-xl bg-base border border-hairline text-xs text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent-cyan/60"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="ghost" onClick={() => setApplyingJob(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Send className="w-3.5 h-3.5" />
                Submit Application
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
