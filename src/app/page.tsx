'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  ArrowRight,
  Code2,
  Target,
  Compass,
  CheckCircle2,
  Check,
  Plus,
  Sparkles,
  BookOpen,
  Building2,
  Scale,
  ChevronDown,
  Lock,
  Layers,
} from 'lucide-react';
import { calculateJobMatch } from '@/lib/matching';
import { useApp } from '@/context/AppContext';
import { CandidateSkill } from '@/types';

const FAQ_ITEMS = [
  {
    q: 'How does SkillBridge AI verify technical skills from GitHub?',
    a: 'When you submit a public GitHub repository URL, the analyzer inspects repository metadata, primary languages, and README documentation via the GitHub REST API v3. Extracted capabilities are tagged as Portfolio-Supported with confidence levels and cited file paths, distinguishing verified work from Self-Reported claims.',
  },
  {
    q: 'Does SkillBridge AI execute submitted repository code?',
    a: 'No. All repository inspection is strictly passive. Code and documentation are read as text and metadata only, and strict SSRF host whitelisting restricts requests to github.com.',
  },
  {
    q: 'How is the job compatibility score calculated?',
    a: 'Compatibility is computed using a deterministic weighted formula: Required Skills Match (55%), Portfolio Evidence Strength (25%), Preferred Skills Match (15%), and Experience Alignment (5%). Every job listing exposes the exact factor breakdown.',
  },
  {
    q: 'Are candidate demographics used in matching or ranking?',
    a: 'No. Candidate names, gender, age, and protected attributes are excluded from all scoring calculations. Rankings depend solely on verified technical skills, evidence confidence, and experience.',
  },
  {
    q: 'How do hiring teams use the Employer ATS?',
    a: 'Employers can publish openings with weighted required and preferred skills, inspect applicant skill dossiers, and advance candidates across Matched, Applied, Assessment, Interview, Offer, and Rejected stages.',
  },
];

export default function LandingPage() {
  const { jobs } = useApp();
  const [selectedSkillNames, setSelectedSkillNames] = useState<string[]>([
    'Python',
    'LangChain',
    'TypeScript',
  ]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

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
    <div className="flex flex-col bg-white text-slate-900">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-24 bg-gradient-to-b from-slate-50 via-white to-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Evidence-First Technical Talent Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-slate-900 leading-[1.12]">
              Hire and get hired on{' '}
              <span className="text-blue-600">verified code evidence</span>.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              SkillBridge AI connects software engineers with global employers by auditing public GitHub repositories, computing explainable compatibility scores, and delivering source-grounded career roadmaps.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                href="/analyzer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Code2 className="w-4 h-4" />
                Analyze GitHub Repository
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/jobs"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-800 font-semibold text-sm border border-slate-300 hover:bg-slate-50 transition-colors shadow-sm"
              >
                <Compass className="w-4 h-4 text-slate-500" />
                Browse Open Roles
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Passive GitHub AST &amp; README auditing
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Transparent 4-factor match formula
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                O*NET-grounded career guidance
              </span>
            </div>
          </div>

          {/* Product Workspace Preview */}
          {targetJob && previewMatch && (
            <div className="mt-16 max-w-5xl mx-auto">
              <div className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.08)] overflow-hidden">
                {/* Mock Window Chrome */}
                <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    SkillBridge AI — Live Compatibility Inspector
                  </div>
                  <Link
                    href="/jobs"
                    className="text-[11px] font-semibold text-blue-600 hover:underline"
                  >
                    Open Full Marketplace
                  </Link>
                </div>

                {/* Interactive Preview Body */}
                <div className="p-6 sm:p-8 space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Toggle Portfolio-Verified Skills
                      </label>
                      <span className="text-xs text-slate-500">
                        {selectedSkillNames.length} skills active
                      </span>
                    </div>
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
                                : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {isSelected ? (
                              <Check className="w-3.5 h-3.5 text-cyan-400" />
                            ) : (
                              <Plus className="w-3.5 h-3.5 text-slate-400" />
                            )}
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
                      <div>
                        <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wider">
                          Role Compatibility Preview
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                          {targetJob.title}
                        </h3>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {targetJob.company_name} · {targetJob.location}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-slate-200 self-start sm:self-auto">
                        <div className="text-right">
                          <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                            Match Score
                          </div>
                          <div className="text-2xl font-bold text-slate-900 leading-tight tabular-nums">
                            {previewMatch.score}%
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                            previewMatch.score >= 80
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : previewMatch.score >= 50
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {previewMatch.score >= 80
                            ? 'Strong Fit'
                            : previewMatch.score >= 50
                            ? 'Moderate Fit'
                            : 'Partial Fit'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                              All required skills satisfied.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-600 leading-relaxed">
                      <strong className="text-slate-900">Formula Summary: </strong>
                      {previewMatch.breakdown.explanation}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Showcase Grid */}
      <section id="features" className="py-20 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Platform Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Built for transparent technical hiring
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Every workflow replaces subjective resume screening with verifiable repository artifacts and reproducible scoring.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Code2,
                title: 'GitHub Portfolio Verification',
                desc: 'Extract frameworks, languages, and architectural signals from public repositories with cited file paths and confidence scores.',
              },
              {
                icon: Scale,
                title: 'Deterministic Match Scoring',
                desc: 'Scores combine required skills (55%), evidence tier (25%), preferred skills (15%), and experience (5%) without LLM variance.',
              },
              {
                icon: Sparkles,
                title: 'Grounded Career Advisor',
                desc: 'Ask transition questions and receive structured recommendations backed by O*NET occupational benchmarks and source citations.',
              },
              {
                icon: BookOpen,
                title: 'Skill Gap Roadmaps',
                desc: 'Compare verified competencies against any open role and track course completion across curated technical resources.',
              },
              {
                icon: Building2,
                title: 'Integrated Employer ATS',
                desc: 'Manage job openings, inspect applicant skill dossiers, and move candidates cleanly from Applied to Offer.',
              },
              {
                icon: Lock,
                title: 'Security & Fairness by Design',
                desc: 'Strict SSRF domain whitelisting, zero remote code execution, and demographic-free scoring criteria.',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-7 rounded-2xl border border-slate-200/90 bg-white hover:border-slate-300 transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              How It Works
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              From repository evidence to global roles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Analyze Your Codebase',
                desc: 'Submit any public GitHub repository. SkillBridge AI inspects metadata, language signals, and documentation to verify your capabilities.',
                href: '/analyzer',
                cta: 'Open Analyzer',
              },
              {
                step: '02',
                title: 'Inspect Compatibility',
                desc: 'Browse engineering roles ranked deterministically against your verified skills, with a transparent breakdown of matched and missing items.',
                href: '/jobs',
                cta: 'Explore Jobs',
              },
              {
                step: '03',
                title: 'Close Gaps & Apply',
                desc: 'Use the Career Advisor and Learning Roadmap to strengthen missing skills, or apply directly with your verified dossier attached.',
                href: '/dashboard',
                cta: 'Go to Dashboard',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-7 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-slate-900 text-cyan-400 font-mono text-xs font-bold">
                    STEP {item.step}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  {item.cta} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Audience Highlights */}
      <section className="py-20 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-slate-50 rounded-2xl p-8 sm:p-10 border border-slate-200/90 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                  <Layers className="w-3.5 h-3.5" />
                  For Engineers
                </span>
                <h3 className="text-2xl font-bold text-slate-900">
                  Prove capabilities with real code
                </h3>
                <ul className="space-y-3 text-sm text-slate-700 pt-2">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>Substantiate technical skills with public GitHub repository citations.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>See exact compatibility math and missing requirements before applying.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>Track learning resources mapped to target role gaps.</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs hover:bg-blue-700 transition-colors"
                >
                  Open Candidate Workspace
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-10 border border-slate-800 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
                  <Building2 className="w-3.5 h-3.5" />
                  For Hiring Teams
                </span>
                <h3 className="text-2xl font-bold text-white">
                  Evaluate talent with structured evidence
                </h3>
                <ul className="space-y-3 text-sm text-slate-300 pt-2">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Inspect verified repository skills alongside every candidate application.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Manage applicants across a 6-stage Kanban ATS pipeline.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>Monitor pipeline conversion and skill demand analytics in real time.</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/employer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 font-semibold text-xs hover:bg-slate-100 transition-colors"
                >
                  Open Employer ATS
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              FAQ
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Frequently asked questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-xl border border-slate-200/90 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-blue-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to verify engineering talent with real evidence?
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            Create an account, analyze a public GitHub repository, or explore active roles.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/auth"
              className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
            >
              Get Started
            </Link>
            <Link
              href="/docs"
              className="px-6 py-3 rounded-xl bg-slate-800 text-slate-100 font-semibold text-sm hover:bg-slate-700 border border-slate-700 transition-colors"
            >
              Read Documentation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
