'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/Toast';
import { StageBadge, VerificationBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ApplicationStage, JobApplication } from '@/types';
import { Building2, Plus, Eye, ArrowRight, Search } from 'lucide-react';

export default function EmployerDashboardPage() {
  const {
    currentUser,
    jobs,
    addJob,
    toggleJobActive,
    applications,
    updateApplicationStatus,
    allProfiles,
    allCandidateSkills,
    isDemoMode,
  } = useApp();
  const { toast } = useToast();

  const employerJobs = jobs.filter(
    (j) => (isDemoMode || !j.is_demo) && (isDemoMode || j.employer_id === currentUser.id)
  );

  const [selectedJobId, setSelectedJobId] = useState<string>(employerJobs[0]?.id || '');
  const [candidateSearch, setCandidateSearch] = useState('');
  const [inspectingApplication, setInspectingApplication] = useState<JobApplication | null>(null);
  const [isCreatingJob, setIsCreatingJob] = useState(false);

  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [remotePolicy, setRemotePolicy] = useState<'remote' | 'hybrid' | 'onsite'>('remote');
  const [salaryRange, setSalaryRange] = useState('');
  const [minExpYears, setMinExpYears] = useState(2);
  const [jobDescription, setJobDescription] = useState('');
  const [requiredSkillsInput, setRequiredSkillsInput] = useState('');
  const [preferredSkillsInput, setPreferredSkillsInput] = useState('');

  useEffect(() => {
    if ((!selectedJobId || !employerJobs.some((j) => j.id === selectedJobId)) && employerJobs.length > 0) {
      setSelectedJobId(employerJobs[0].id);
    }
  }, [employerJobs, selectedJobId]);

  const selectedJob = employerJobs.find((j) => j.id === selectedJobId) || employerJobs[0];
  const jobApplications = applications.filter((a) => {
    if (a.job_id !== selectedJobId) return false;
    const q = candidateSearch.trim().toLowerCase();
    if (!q) return true;
    const cand = allProfiles.find((p) => p.id === a.candidate_id) || a.candidate;
    const candSkills = allCandidateSkills
      .filter((s) => s.profile_id === a.candidate_id)
      .map((s) => s.skill_name.toLowerCase());
    return (
      (cand?.full_name || '').toLowerCase().includes(q) ||
      (cand?.headline || '').toLowerCase().includes(q) ||
      candSkills.some((sk) => sk.includes(q))
    );
  });
  const pipelineStages: ApplicationStage[] = [
    'Matched',
    'Applied',
    'Assessment',
    'Interview',
    'Offer',
    'Rejected',
  ];

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !jobDescription.trim()) return;

    const reqSkills = requiredSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const prefSkills = preferredSkillsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    addJob({
      employer_id: currentUser.id,
      title: jobTitle,
      company_name: companyName,
      description: jobDescription,
      location: jobLocation,
      remote_policy: remotePolicy,
      employment_type: 'full-time',
      min_experience_years: Number(minExpYears),
      salary_range: salaryRange,
      eligibility_requirements: ['Eligible for full-time employment'],
      is_active: true,
      is_demo: false,
      skills: [
        ...reqSkills.map((s, i) => ({
          id: `new-req-${i}`,
          job_id: '',
          skill_name: s,
          is_required: true,
          weight: 4,
        })),
        ...prefSkills.map((s, i) => ({
          id: `new-pref-${i}`,
          job_id: '',
          skill_name: s,
          is_required: false,
          weight: 2,
        })),
      ],
    });

    toast({ title: 'Role published', description: jobTitle, variant: 'success' });
    setIsCreatingJob(false);
    setJobTitle('');
    setJobDescription('');
  };

  const handleStageAdvance = (appId: string, nextStage: ApplicationStage) => {
    updateApplicationStatus(appId, nextStage);
    toast({ title: `Moved to ${nextStage}`, variant: 'info' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-elevated border border-hairline font-mono text-[11px] text-accent-cyan">
            <Building2 className="w-3.5 h-3.5" />
            <span>Employer ATS</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-ink-primary">
            Recruitment Pipeline
          </h1>
        </div>

        <Button type="button" onClick={() => setIsCreatingJob(true)}>
          <Plus className="w-4 h-4" />
          Post New Opening
        </Button>
      </div>

      {/* Role Selector */}
      <div className="rounded-card bg-surface border border-hairline p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            Role
          </label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            aria-label="Select active job pipeline"
            className="px-3.5 py-2 rounded-xl bg-base border border-hairline text-xs font-medium text-ink-primary focus:outline-none focus:border-accent-cyan/60 max-w-md truncate"
          >
            {employerJobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} ({job.company_name}) {!job.is_active ? '— Closed' : ''}
              </option>
            ))}
          </select>
          {selectedJob && (
            <button
              type="button"
              onClick={() => toggleJobActive(selectedJob.id)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] border transition-colors ${
                selectedJob.is_active
                  ? 'bg-cyan-500/10 text-accent-cyan border-cyan-500/25'
                  : 'bg-elevated text-ink-muted border-hairline'
              }`}
            >
              {selectedJob.is_active ? 'Active' : 'Closed'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-ink-muted">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={candidateSearch}
              onChange={(e) => setCandidateSearch(e.target.value)}
              placeholder="Search applicants or skills..."
              aria-label="Search applicants by name or skill"
              className="pl-8 pr-3 py-1.5 rounded-lg bg-base border border-hairline text-xs font-sans text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent-cyan/60"
            />
          </div>
          <span>
            Applicants: <strong className="text-ink-primary">{jobApplications.length}</strong>
          </span>
          <span>
            Required:{' '}
            <strong className="text-ink-primary">
              {selectedJob?.skills.filter((s) => s.is_required).length || 0}
            </strong>
          </span>
        </div>
      </div>

      {/* Kanban or Empty State */}
      {employerJobs.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No job postings published yet"
          description="Publish your first engineering role to start receiving verified candidates and deterministic compatibility rankings."
          action={
            <Button type="button" onClick={() => setIsCreatingJob(true)}>
              Post a Role
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {pipelineStages.map((stage) => {
          const stageApps = jobApplications.filter((a) => a.status === stage);
          return (
            <div
              key={stage}
              className="rounded-card bg-surface border border-hairline p-4 flex flex-col min-h-[380px]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-hairline mb-3">
                <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary font-semibold">
                  {stage}
                </span>
                <span className="w-5 h-5 rounded-md bg-elevated border border-hairline font-mono text-[11px] text-accent-cyan flex items-center justify-center">
                  {stageApps.length}
                </span>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto">
                {stageApps.map((app) => {
                  const candidate =
                    allProfiles.find((p) => p.id === app.candidate_id) || app.candidate;

                  return (
                    <div
                      key={app.id}
                      className="p-3.5 rounded-xl bg-elevated/70 border border-hairline hover:border-accent-cyan/35 transition-colors space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-semibold text-xs text-ink-primary truncate">
                          {candidate?.full_name || 'Candidate'}
                        </div>
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/10 text-accent-cyan border border-cyan-500/20 shrink-0">
                          {app.match_score}%
                        </span>
                      </div>

                      <div className="text-[11px] text-ink-muted truncate">
                        {candidate?.headline || 'Engineering Candidate'}
                      </div>

                      <div className="pt-2 border-t border-hairline flex items-center justify-between text-[11px]">
                        <button
                          type="button"
                          onClick={() => setInspectingApplication(app)}
                          className="text-accent-cyan hover:underline font-medium inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          Review
                        </button>

                        {stage === 'Applied' && (
                          <button
                            type="button"
                            onClick={() => handleStageAdvance(app.id, 'Assessment')}
                            className="font-mono text-[11px] text-indigo-300 hover:text-ink-primary inline-flex items-center gap-1"
                          >
                            Assess <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        {stage === 'Assessment' && (
                          <button
                            type="button"
                            onClick={() => handleStageAdvance(app.id, 'Interview')}
                            className="font-mono text-[11px] text-amber-300 hover:text-ink-primary inline-flex items-center gap-1"
                          >
                            Interview <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        {stage === 'Interview' && (
                          <button
                            type="button"
                            onClick={() => handleStageAdvance(app.id, 'Offer')}
                            className="font-mono text-[11px] text-emerald-300 hover:text-ink-primary inline-flex items-center gap-1"
                          >
                            Offer <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {stageApps.length === 0 && (
                  <div className="text-center py-10 font-mono text-[11px] text-ink-muted">
                    Empty
                  </div>
                )}
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* Inspect Candidate Modal */}
      {inspectingApplication && (
        <Modal
          isOpen={Boolean(inspectingApplication)}
          onClose={() => setInspectingApplication(null)}
          title="Applicant Dossier"
          maxWidth="lg"
        >
          {(() => {
            const candidate =
              allProfiles.find((p) => p.id === inspectingApplication.candidate_id) ||
              inspectingApplication.candidate;
            const applicantSkills = allCandidateSkills.filter(
              (s) => s.profile_id === inspectingApplication.candidate_id
            );

            return (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-elevated border border-hairline flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-base text-ink-primary">
                      {candidate?.full_name || 'Candidate'}
                    </h3>
                    <p className="text-xs text-ink-secondary">{candidate?.headline}</p>
                    <div className="font-mono text-[11px] text-ink-muted mt-1">
                      {candidate?.location || 'Remote'} · {candidate?.experience_years ?? 0}y exp
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <div className="font-mono text-2xl font-bold text-accent-cyan">
                      {inspectingApplication.match_score}%
                    </div>
                    <StageBadge stage={inspectingApplication.status} />
                  </div>
                </div>

                {inspectingApplication.notes && (
                  <div className="p-3.5 rounded-xl bg-base border border-hairline text-xs text-ink-secondary">
                    {inspectingApplication.notes}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Skills on Record ({applicantSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {applicantSkills.map((s) => (
                      <div
                        key={s.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-elevated border border-hairline text-xs text-ink-primary"
                      >
                        <span>{s.skill_name}</span>
                        <VerificationBadge level={s.verification_level} showIcon={false} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-hairline space-y-2">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    Update Stage
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {pipelineStages.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          handleStageAdvance(inspectingApplication.id, st);
                          setInspectingApplication((prev) =>
                            prev ? { ...prev, status: st } : null
                          );
                        }}
                        className={`px-3 py-1.5 rounded-lg font-mono text-xs border transition-colors ${
                          inspectingApplication.status === st
                            ? 'bg-accent-cyan/15 border-accent-cyan/40 text-accent-cyan'
                            : 'bg-base border-hairline text-ink-secondary hover:text-ink-primary'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* Create Job Modal */}
      {isCreatingJob && (
        <Modal
          isOpen={isCreatingJob}
          onClose={() => setIsCreatingJob(false)}
          title="Post New Opening"
          maxWidth="lg"
        >
          <form onSubmit={handleCreateJob} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Senior ML Engineer"
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                  required
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Company
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                  required
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                  required
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Work Policy
                </label>
                <select
                  value={remotePolicy}
                  onChange={(e) => setRemotePolicy(e.target.value as 'remote' | 'hybrid' | 'onsite')}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                >
                  <option value="remote">Global Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">Onsite</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Salary Range
                </label>
                <input
                  type="text"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Min Exp (Years)
                </label>
                <input
                  type="number"
                  min={0}
                  value={minExpYears}
                  onChange={(e) => setMinExpYears(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Required Skills
                </label>
                <input
                  type="text"
                  value={requiredSkillsInput}
                  onChange={(e) => setRequiredSkillsInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                  required
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Preferred Skills
                </label>
                <input
                  type="text"
                  value={preferredSkillsInput}
                  onChange={(e) => setPreferredSkillsInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                Description
              </label>
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary"
                required
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsCreatingJob(false)}>
                Cancel
              </Button>
              <Button type="submit">Publish Role</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
