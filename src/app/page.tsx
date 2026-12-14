'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Code2,
  Target,
  Compass,
  CheckCircle2,
  Check,
  Plus,
} from 'lucide-react';
import { calculateJobMatch } from '@/lib/matching';
import { useApp } from '@/context/AppContext';
import { CandidateSkill } from '@/types';

export default function LandingPage() {
  const { jobs } = useApp();
  const [selectedSkillNames, setSelectedSkillNames] = useState<string[]>([
    'Python',
    'LangChain',
    'TypeScript',
  ]);
  const availableSkills = [
    'Python',
    'LangChain',
    'Vector Databases (pgvector)',
    'FastAPI',
    'React',
    'TypeScript',
    'PyTorch',
    'Docker',
    'Kubernetes',
  ];

  const toggleSkill = (skill: string) => {
    setSelectedSkillNames((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const previewSkills: CandidateSkill[] = selectedSkillNames.map((name, i) => ({
    id: `prev-${i}`,
    profile_id: 'preview',
    skill_name: name,
    category: 'ai_ml',
    verification_level: 'Portfolio-Supported',
    confidence: 0.92,
  }));

  const targetJob = jobs[0];
  const previewMatch = targetJob ? calculateJobMatch(targetJob, previewSkills, 3) : null;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 sm:pt-20 sm:pb-24 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-6">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Evidence-Based Technical Hiring Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15]">
              Connecting verified engineers with{' '}
              <span className="text-blue-600">global employers</span>.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              Evaluate software talent through real GitHub repository evidence, transparent skill compatibility scoring, and structured career guidance.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href="/analyzer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Code2 className="w-4 h-4" />
                Analyze GitHub Repository
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/jobs"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white text-slate-800 font-semibold text-sm border border-slate-300 hover:bg-slate-50 transition-colors shadow-sm"
              >
                <Compass className="w-4 h-4 text-slate-500" />
                Browse Open Roles
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Codebase-verified skills
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                Deterministic scoring breakdown
              </span>
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-600" />
                Source-cited career guidance
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Compatibility Calculator */}
      {targetJob && previewMatch && (
        <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Transparent Matching
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
                Interactive Compatibility Calculator
              </h2>
              <p className="text-slate-600 text-sm mt-2">
                Select technical skills to inspect how our weighted matching model evaluates compatibility against role requirements.
              </p>
            </div>

            <div className="max-w-4xl mx-auto bg-slate-50 rounded-xl border border-slate-200 p-6 sm:p-8">
              <div className="mb-6">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5 block">
                  Portfolio-Verified Skills
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableSkills.map((skill) => {
                    const isSelected = selectedSkillNames.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isSelected
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Plus className="w-3.5 h-3.5 text-slate-400" />}
                        {skill}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                      Benchmark Role
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-0.5">{targetJob.title}</h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {targetJob.company_name} · {targetJob.location}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-200 self-start sm:self-auto">
                    <div className="text-right">
                      <div className="text-[11px] text-slate-500 font-medium">Match Score</div>
                      <div className="text-2xl font-bold text-slate-900 leading-tight">
                        {previewMatch.score}%
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-[11px] font-semibold border ${
                        previewMatch.score >= 80
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : previewMatch.score >= 50
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {previewMatch.score >= 80 ? 'Strong' : previewMatch.score >= 50 ? 'Moderate' : 'Partial'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Matched Required Skills ({previewMatch.breakdown.matched_required_skills.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {previewMatch.breakdown.matched_required_skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200"
                        >
                          {s}
                        </span>
                      ))}
                      {previewMatch.breakdown.matched_required_skills.length === 0 && (
                        <span className="text-xs text-slate-400">No required skills selected.</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-amber-600" />
                      Missing Required Skills ({previewMatch.breakdown.missing_required_skills.length})
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {previewMatch.breakdown.missing_required_skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 text-xs font-medium border border-amber-200"
                        >
                          {s}
                        </span>
                      ))}
                      {previewMatch.breakdown.missing_required_skills.length === 0 && (
                        <span className="text-xs text-emerald-600 font-medium">
                          All required skills matched.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Assessment: </strong>
                  {previewMatch.breakdown.explanation}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Core Capabilities */}
      <section className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Platform Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1.5">
              Built for Objective Technical Evaluation
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Replacing keyword-heavy resumes with verifiable repositories, transparent algorithms, and actionable development plans.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mb-5">
                  <Code2 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">
                  1. GitHub Portfolio Analysis
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Inspect public repositories to verify architectures, dependencies, and implementation patterns. Distinguishes repository-backed skills from self-reported claims.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  href="/analyzer"
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1"
                >
                  Open Portfolio Analyzer <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-100 flex items-center justify-center mb-5">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">
                  2. Explainable Job Matching
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Compatibility scores are computed deterministically from required skills, verification confidence, preferred capabilities, and years of experience.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  href="/jobs"
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1"
                >
                  Explore Job Marketplace <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center mb-5">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">
                  3. Grounded Career Guidance
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Receive career transition advice and targeted learning pathways grounded in occupational standards and architecture guides with explicit citations.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  href="/advisor"
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1"
                >
                  Open Career Advisor <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Candidate vs Employer Split */}
      <section className="py-16 sm:py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            <div className="bg-slate-50 rounded-xl p-8 border border-slate-200 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                  For Engineers
                </span>
                <h3 className="text-2xl font-bold text-slate-900 mt-1.5 mb-4">
                  Showcase Verified Code Capabilities
                </h3>
                <ul className="space-y-3 text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>Connect public GitHub repositories to substantiate technical skills.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>Inspect exact skill gaps and weighting criteria for each opening.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>Track learning milestones aligned to your target engineering track.</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 transition-colors"
                >
                  Open Candidate Dashboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-8 border border-slate-800 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                  For Hiring Teams
                </span>
                <h3 className="text-2xl font-bold text-white mt-1.5 mb-4">
                  Streamline Technical Screening
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Review repository-backed evidence before scheduling technical interviews.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Manage candidates across structured ATS stages from Applied to Offer.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Define required and preferred skill weights with deterministic scoring.</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/employer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-slate-900 font-semibold text-xs hover:bg-slate-100 transition-colors"
                >
                  Open Employer ATS
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-14 bg-slate-900 text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold">
            Start verifying engineering capabilities
          </h2>
          <p className="mt-3 text-sm text-slate-300 max-w-xl mx-auto">
            Analyze a public GitHub repository or browse open technical positions.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/analyzer"
              className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
            >
              Analyze Repository
            </Link>
            <Link
              href="/jobs"
              className="px-5 py-2.5 rounded-lg bg-slate-800 text-slate-100 font-semibold text-sm hover:bg-slate-700 border border-slate-700 transition-colors"
            >
              Browse Roles
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
