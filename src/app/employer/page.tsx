'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { StageBadge, VerificationBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ApplicationStage, JobApplication } from '@/types';
import { Building2, Plus, Eye, ArrowRight } from 'lucide-react';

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
  } = useApp();

  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id || '');
  const [inspectingApplication, setInspectingApplication] = useState<JobApplication | null>(null);
  const [isCreatingJob, setIsCreatingJob] = useState(false);

  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('TechCorp Global AI');
  const [jobLocation, setJobLocation] = useState('San Francisco, CA / Remote');
  const [remotePolicy, setRemotePolicy] = useState<'remote' | 'hybrid' | 'onsite'>('remote');
  const [salaryRange, setSalaryRange] = useState('$130,000 - $160,000 USD');
  const [minExpYears, setMinExpYears] = useState(3);
  const [jobDescription, setJobDescription] = useState('');
  const [requiredSkillsInput, setRequiredSkillsInput] = useState('Python, LangChain, pgvector');
  const [preferredSkillsInput, setPreferredSkillsInput] = useState('FastAPI, Docker, TypeScript');

  useEffect(() => {
    if (!selectedJobId && jobs.length > 0) {
      setSelectedJobId(jobs[0].id);
    }
  }, [jobs, selectedJobId]);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) || jobs[0];
  const jobApplications = applications.filter((a) => a.job_id === selectedJobId);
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

    setIsCreatingJob(false);
    setJobTitle('');
    setJobDescription('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Indigo & Blue Identity Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#5B21B6] via-[#4361EE] to-[#2563EB] text-white p-6 sm:p-8 shadow-[0_10px_28px_rgba(91,33,182,0.22)] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -top-10 w-52 h-52 rounded-full bg-[#06B6D4]/20 blur-2xl" />
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/20">
            <Building2 className="w-3.5 h-3.5" />
            Employer ATS
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Recruitment Pipeline &amp; Candidate Review
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100 max-w-xl">
            Evaluate applicants using verified repository evidence and manage stage transitions across open roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreatingJob(true)}
          className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#5B21B6] font-semibold text-xs hover:bg-slate-100 shadow-sm transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          Post New Opening
        </button>
      </div>

      {/* Job Selector */}
      <div className="bg-white rounded-2xl p-5 border border-[#5B21B6]/20 shadow-[0_2px_12px_rgba(91,33,182,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 shrink-0">
            Active Role:
          </label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-900 bg-[#F8F7FF] focus:outline-none focus:ring-2 focus:ring-[#4361EE]/40 max-w-md truncate"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} ({job.company_name}) {!job.is_active ? '— Closed' : ''}
              </option>
            ))}
          </select>
          {selectedJob && (
            <button
              type="button"
              onClick={() => toggleJobActive(selectedJob.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                selectedJob.is_active
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200'
              }`}
            >
              {selectedJob.is_active ? 'Status: Active' : 'Status: Closed'}
            </button>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-500">
          <span>
            Applicants: <strong className="text-[#4361EE]">{jobApplications.length}</strong>
          </span>
          <span>·</span>
          <span>
            Required Skills:{' '}
            <strong className="text-[#5B21B6]">
              {selectedJob?.skills.filter((s) => s.is_required).length || 0}
            </strong>
          </span>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {pipelineStages.map((stage) => {
          const stageApps = jobApplications.filter((a) => a.status === stage);

          return (
            <div
              key={stage}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-[0_2px_10px_rgba(67,97,238,0.03)] flex flex-col min-h-[400px]"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {stage}
                </span>
                <span className="w-5 h-5 rounded-full bg-[#F8F7FF] border border-[#4361EE]/20 text-[#4361EE] text-xs font-bold flex items-center justify-center">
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
                      className="p-3.5 bg-[#F8F7FF]/70 rounded-xl border border-slate-200/80 hover:border-[#4361EE]/40 hover:bg-white transition-all space-y-2.5 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-bold text-xs text-slate-900 truncate">
                          {candidate?.full_name || 'Candidate'}
                        </div>
                        <span className="text-[10px] font-bold bg-[#4361EE]/10 text-[#4361EE] border border-[#4361EE]/20 px-1.5 py-0.5 rounded-md shrink-0">
                          {app.match_score}%
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 truncate">
                        {candidate?.headline || 'Engineering Candidate'}
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-[11px]">
                        <button
                          type="button"
                          onClick={() => setInspectingApplication(app)}
                          className="text-[#4361EE] hover:text-[#7B2FF7] hover:underline font-semibold flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          Review
                        </button>

                        {stage === 'Applied' && (
                          <button
                            type="button"
                            onClick={() => updateApplicationStatus(app.id, 'Assessment')}
                            className="text-[#7B2FF7] hover:text-[#5B21B6] font-semibold inline-flex items-center gap-1"
                          >
                            Assess <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        {stage === 'Assessment' && (
                          <button
                            type="button"
                            onClick={() => updateApplicationStatus(app.id, 'Interview')}
                            className="text-amber-600 hover:text-amber-800 font-semibold inline-flex items-center gap-1"
                          >
                            Interview <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        {stage === 'Interview' && (
                          <button
                            type="button"
                            onClick={() => updateApplicationStatus(app.id, 'Offer')}
                            className="text-emerald-600 hover:text-emerald-800 font-semibold inline-flex items-center gap-1"
                          >
                            Offer <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {stageApps.length === 0 && (
                  <div className="text-center py-10 text-[11px] text-slate-400">No candidates</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Inspect Candidate Modal */}
      {inspectingApplication && (
        <Modal
          isOpen={Boolean(inspectingApplication)}
          onClose={() => setInspectingApplication(null)}
          title="Applicant Competency Dossier"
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
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-[#F8F7FF] to-indigo-50/70 border border-[#4361EE]/20">
                  <div>
                    <h3 className="font-bold text-base text-slate-900">
                      {candidate?.full_name || 'Candidate'}
                    </h3>
                    <p className="text-xs text-slate-500">{candidate?.headline}</p>
                    <div className="text-xs text-slate-500 mt-1">
                      {candidate?.location || 'Remote'} · {candidate?.experience_years ?? 0} years
                      experience
                    </div>
                  </div>

                  <div className="text-right space-y-1">
                    <span className="text-[10px] font-semibold uppercase text-[#4361EE] block">
                      Compatibility
                    </span>
                    <div className="text-2xl font-extrabold bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] bg-clip-text text-transparent">
                      {inspectingApplication.match_score}%
                    </div>
                    <StageBadge stage={inspectingApplication.status} />
                  </div>
                </div>

                {inspectingApplication.notes && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                      Application Note
                    </h4>
                    <p className="text-xs text-slate-700 bg-[#F8F7FF] p-3 rounded-xl border border-slate-200">
                      {inspectingApplication.notes}
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    Candidate Skills ({applicantSkills.length})
                  </h4>
                  {applicantSkills.length === 0 ? (
                    <div className="text-xs text-slate-500 bg-[#F8F7FF] p-3 rounded-xl border border-slate-200">
                      No verified skills attached to this applicant profile yet.
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {applicantSkills.map((s) => (
                        <div
                          key={s.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F8F7FF] text-slate-800 border border-slate-200"
                        >
                          <span>{s.skill_name}</span>
                          <VerificationBadge level={s.verification_level} showIcon={false} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-2">
                    Update Pipeline Stage
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {pipelineStages.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          updateApplicationStatus(inspectingApplication.id, st);
                          setInspectingApplication((prev) =>
                            prev ? { ...prev, status: st } : null
                          );
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          inspectingApplication.status === st
                            ? 'bg-gradient-to-r from-[#5B21B6] to-[#4361EE] text-white border-transparent shadow-sm'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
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
          title="Post Engineering Opening"
          maxWidth="lg"
        >
          <form onSubmit={handleCreateJob} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="Senior Machine Learning Engineer"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#4361EE]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#4361EE]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#4361EE]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Work Policy
                </label>
                <select
                  value={remotePolicy}
                  onChange={(e) => setRemotePolicy(e.target.value as 'remote' | 'hybrid' | 'onsite')}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="remote">Global Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">Onsite</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Salary Range
                </label>
                <input
                  type="text"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  placeholder="$140,000 - $175,000"
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#4361EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Minimum Years Experience
                </label>
                <input
                  type="number"
                  min={0}
                  value={minExpYears}
                  onChange={(e) => setMinExpYears(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#4361EE]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={requiredSkillsInput}
                  onChange={(e) => setRequiredSkillsInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#4361EE]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Preferred Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={preferredSkillsInput}
                  onChange={(e) => setPreferredSkillsInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#4361EE]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Role Description &amp; Responsibilities
              </label>
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Describe technical responsibilities, architecture scope, and team collaboration..."
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-[#4361EE]"
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCreatingJob(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#5B21B6] to-[#4361EE] text-white font-semibold text-xs hover:brightness-110"
              >
                Publish Role
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
