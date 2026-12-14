'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { calculateJobMatch } from '@/lib/matching';
import { RemoteBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Job, MatchResult } from '@/types';
import {
  Compass,
  Search,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  Send,
  Info,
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
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRemote, setSelectedRemote] = useState<string>('all');
  const [selectedSkillFilter, setSelectedSkillFilter] = useState<string>('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [inspectingJobMatch, setInspectingJobMatch] = useState<MatchResult | null>(null);
  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const [applicationNotes, setApplicationNotes] = useState('');

  const allJobSkills = Array.from(
    new Set(jobs.flatMap((j) => j.skills.map((s) => s.skill_name)))
  ).sort();

  const filteredJobs = jobs.filter((job) => {
    if (!job.is_active) return false;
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

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    const match = calculateJobMatch(applyingJob, candidateSkills, currentUser.experience_years);
    submitApplication(applyingJob.id, applicationNotes, {
      score: match.score,
      breakdown: match.breakdown,
    });
    setApplyingJob(null);
    setApplicationNotes('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Cyan & Blue Identity Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#06B6D4] via-[#2563EB] to-[#4361EE] text-white p-6 sm:p-8 shadow-[0_10px_28px_rgba(6,182,212,0.2)] space-y-2 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 w-52 h-52 rounded-full bg-white/15 blur-2xl" />
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/20">
          <Compass className="w-3.5 h-3.5" />
          Job Marketplace
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight relative z-10">
          Engineering &amp; AI Opportunities
        </h1>
        <p className="text-xs sm:text-sm text-cyan-50 max-w-2xl relative z-10">
          Compatibility scores are computed transparently from your verified portfolio skills, preferred competencies, and experience alignment.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-6 border border-[#06B6D4]/20 shadow-[0_2px_12px_rgba(6,182,212,0.05)] space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#06B6D4]">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by job title, company, or technology..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/40 focus:border-[#06B6D4] text-sm bg-[#F8F7FF]/50"
            />
          </div>

          <div className="w-full md:w-44">
            <select
              value={selectedRemote}
              onChange={(e) => setSelectedRemote(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/40 text-sm bg-white"
            >
              <option value="all">All Work Modes</option>
              <option value="remote">Global Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>

          <div className="w-full md:w-52">
            <select
              value={selectedSkillFilter}
              onChange={(e) => setSelectedSkillFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/40 text-sm bg-white"
            >
              <option value="all">All Skills</option>
              {allJobSkills.map((sk) => (
                <option key={sk} value={sk}>
                  {sk}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={`w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all shrink-0 ${
              showSavedOnly
                ? 'bg-gradient-to-r from-[#06B6D4] to-[#4361EE] text-white border-transparent shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#06B6D4]/50'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Saved ({savedJobIds.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>
            Showing <strong className="text-slate-900">{matchedJobsList.length}</strong> open positions
          </span>
          {currentUser.role === 'candidate' && (
            <span className="text-[#4361EE] font-medium">
              Scored for {currentUser.full_name} ({currentUser.experience_years} yrs exp)
            </span>
          )}
        </div>
      </div>

      {/* Job Listings */}
      {matchedJobsList.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-700">No matching roles found</p>
          <p className="text-xs text-slate-500">
            Try adjusting your search keywords or clearing active filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#06B6D4] to-[#4361EE] text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {matchedJobsList.map(({ job, score, breakdown }) => {
            const isSaved = savedJobIds.includes(job.id);
            const application = applications.find(
              (a) => a.job_id === job.id && a.candidate_id === currentUser.id
            );
            const hasApplied = Boolean(application);

            return (
              <div
                key={job.id}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-[#06B6D4]/50 transition-all duration-200 space-y-4 shadow-[0_2px_10px_rgba(6,182,212,0.04)] hover:shadow-[0_8px_24px_rgba(6,182,212,0.09)]"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2 className="text-lg font-bold text-slate-900">{job.title}</h2>
                      <RemoteBadge policy={job.remote_policy} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">{job.company_name}</span>
                      <span>·</span>
                      <span>{job.location}</span>
                      {job.salary_range && (
                        <>
                          <span>·</span>
                          <span className="font-semibold text-slate-800">{job.salary_range}</span>
                        </>
                      )}
                      <span>·</span>
                      <span>Min {job.min_experience_years} yrs exp</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start lg:self-auto">
                    <button
                      type="button"
                      onClick={() => setInspectingJobMatch({ job, score, breakdown })}
                      className="flex items-center gap-2.5 bg-[#F8F7FF] hover:bg-cyan-50/70 px-3.5 py-2 rounded-xl border border-[#06B6D4]/30 transition-colors text-left"
                      title="Inspect score breakdown"
                    >
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Match Score
                        </div>
                        <div className="text-xl font-extrabold bg-gradient-to-r from-[#06B6D4] to-[#4361EE] bg-clip-text text-transparent leading-none tabular-nums">
                          {score}%
                        </div>
                      </div>
                      <Info className="w-4 h-4 text-[#06B6D4]" />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSaveJob(job.id)}
                      className={`p-2.5 rounded-xl border transition-colors ${
                        isSaved
                          ? 'bg-cyan-50 border-[#06B6D4]/40 text-[#06B6D4]'
                          : 'border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                      }`}
                      aria-label={isSaved ? 'Remove bookmark' : 'Bookmark job'}
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setApplyingJob(job)}
                      disabled={hasApplied}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        hasApplied
                          ? 'bg-slate-100 text-slate-500 border border-slate-200 cursor-not-allowed'
                          : 'bg-gradient-to-r from-[#06B6D4] to-[#4361EE] text-white hover:brightness-110 shadow-sm'
                      }`}
                    >
                      {hasApplied ? `Applied (${application?.status})` : 'Apply Now'}
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {job.description}
                </p>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-400 font-medium mr-1">Required:</span>
                    {job.skills
                      .filter((s) => s.is_required)
                      .map((s) => {
                        const isMatched = breakdown.matched_required_skills.includes(s.skill_name);
                        return (
                          <span
                            key={s.id}
                            className={`px-2.5 py-0.5 rounded-md font-medium ${
                              isMatched
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {s.skill_name}
                          </span>
                        );
                      })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setInspectingJobMatch({ job, score, breakdown })}
                    className="text-[#4361EE] hover:text-[#7B2FF7] hover:underline font-semibold"
                  >
                    Inspect Breakdown
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Score Breakdown Modal */}
      {inspectingJobMatch && (
        <Modal
          isOpen={Boolean(inspectingJobMatch)}
          onClose={() => setInspectingJobMatch(null)}
          title={`Match Breakdown: ${inspectingJobMatch.job.title}`}
          maxWidth="xl"
        >
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#F8F7FF] to-cyan-50/60 border border-[#06B6D4]/25 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4361EE]">
                  Compatibility Score
                </span>
                <div className="text-3xl font-extrabold bg-gradient-to-r from-[#06B6D4] to-[#4361EE] bg-clip-text text-transparent">
                  {inspectingJobMatch.score} / 100
                </div>
              </div>
              <div className="text-right text-xs text-slate-600">
                <div>
                  Employer: <strong>{inspectingJobMatch.job.company_name}</strong>
                </div>
                <div>Location: {inspectingJobMatch.job.location}</div>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Weighted Formula Factors
              </h4>
              <div className="p-3.5 rounded-xl bg-[#F8F7FF] border border-slate-200 text-xs font-mono space-y-1 text-slate-700">
                <div>
                  Required Skills (55%): {inspectingJobMatch.breakdown.required_skills_match_ratio}
                </div>
                <div>
                  Portfolio Evidence (25%):{' '}
                  {inspectingJobMatch.breakdown.portfolio_evidence_multiplier}
                </div>
                <div>
                  Preferred Skills (15%): {inspectingJobMatch.breakdown.preferred_skills_match_ratio}
                </div>
                <div>
                  Experience Alignment (5%):{' '}
                  {inspectingJobMatch.breakdown.experience_alignment_score}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
              <strong>Summary: </strong>
              {inspectingJobMatch.breakdown.explanation}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h5 className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Matched Skills ({inspectingJobMatch.breakdown.matched_required_skills.length})
                </h5>
                <div className="space-y-1">
                  {inspectingJobMatch.breakdown.matched_required_skills.map((s) => (
                    <div
                      key={s}
                      className="p-2 rounded-lg bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 font-medium"
                    >
                      {s}
                    </div>
                  ))}
                  {inspectingJobMatch.breakdown.matched_required_skills.length === 0 && (
                    <div className="text-xs text-slate-400">No required skills matched yet.</div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <h5 className="text-xs font-bold text-[#EC4899] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-[#EC4899]" />
                  Skill Gaps ({inspectingJobMatch.breakdown.missing_required_skills.length})
                </h5>
                <div className="space-y-1">
                  {inspectingJobMatch.breakdown.missing_required_skills.map((s) => (
                    <div
                      key={s}
                      className="p-2 rounded-lg bg-pink-50 text-[#EC4899] text-xs border border-pink-200 font-medium"
                    >
                      {s}
                    </div>
                  ))}
                  {inspectingJobMatch.breakdown.missing_required_skills.length === 0 && (
                    <div className="text-xs text-emerald-600 font-medium">
                      All required skills satisfied.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                Eligibility Check
              </h5>
              {inspectingJobMatch.breakdown.eligibility_passed ? (
                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Meets minimum experience baseline for this role.
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 text-amber-800 text-xs border border-amber-200 space-y-1">
                  <div className="font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    Experience Gap Detected
                  </div>
                  {inspectingJobMatch.breakdown.eligibility_issues.map((issue, idx) => (
                    <div key={idx} className="text-amber-700 pl-6">
                      {issue}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Apply Modal */}
      {applyingJob && (
        <Modal
          isOpen={Boolean(applyingJob)}
          onClose={() => setApplyingJob(null)}
          title={`Apply to ${applyingJob.title}`}
          maxWidth="md"
        >
          <form onSubmit={handleApplySubmit} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#F8F7FF] border border-slate-200 text-xs space-y-1">
              <div>
                Company: <strong>{applyingJob.company_name}</strong>
              </div>
              <div>
                Location: <strong>{applyingJob.location}</strong>
              </div>
              <div className="text-slate-500 pt-1">
                Your verified skills and compatibility breakdown will be included with your application.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Cover Note (Optional)
              </label>
              <textarea
                rows={3}
                value={applicationNotes}
                onChange={(e) => setApplicationNotes(e.target.value)}
                placeholder="Highlight relevant projects or engineering experience..."
                className="w-full p-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#06B6D4] text-xs text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setApplyingJob(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#06B6D4] to-[#4361EE] text-white font-semibold text-xs hover:brightness-110"
              >
                <Send className="w-3.5 h-3.5" />
                Submit Application
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
