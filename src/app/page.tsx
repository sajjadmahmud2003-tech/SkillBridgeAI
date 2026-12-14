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
    <div className="flex flex-col bg-[#F8F7FF] text-slate-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 bg-gradient-to-b from-[#F8F7FF] via-white to-white border-b border-slate-200/70">
        {/* Decorative Abstract Shapes */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#4361EE]/15 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute top-12 -right-24 w-96 h-96 rounded-full bg-[#7B2FF7]/15 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute bottom-10 left-1/3 w-72 h-72 rounded-full bg-[#06B6D4]/10 blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#4361EE]/10 via-[#7B2FF7]/10 to-[#EC4899]/10 text-[#5B21B6] border border-[#7B2FF7]/20 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#7B2FF7]" />
              <span>Evidence-First Technical Talent Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              Hire and get hired on{' '}
              <span className="bg-gradient-to-r from-[#4361EE] via-[#7B2FF7] to-[#EC4899] bg-clip-text text-transparent">
                verified code evidence
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
              SkillBridge AI connects software engineers with global employers by auditing public GitHub repositories, computing explainable compatibility scores, and delivering source-grounded career roadmaps.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Link
                href="/analyzer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white font-semibold text-sm hover:brightness-110 shadow-[0_6px_20px_rgba(67,97,238,0.32)] hover:-translate-y-0.5 transition-all duration-200"
              >
                <Code2 className="w-4 h-4" />
                Analyze GitHub Repository
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/jobs"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-800 font-semibold text-sm border border-slate-200 hover:border-[#4361EE]/40 hover:bg-[#F8F7FF] shadow-sm hover:-translate-y-0.5 transition-all duration-200"
              >
                <Compass className="w-4 h-4 text-[#06B6D4]" />
                Browse Open Roles
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-slate-600 font-medium">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#06B6D4]" />
                Passive GitHub AST &amp; README auditing
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#4361EE]" />
                Transparent 4-factor match formula
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#7B2FF7]" />
                O*NET-grounded career guidance
              </span>
            </div>
          </div>

          {/* Product Workspace Preview */}
          {targetJob && previewMatch && (
            <div className="mt-16 max-w-5xl mx-auto">
              <div className="p-[1px] rounded-2xl bg-gradient-to-r from-[#4361EE]/30 via-[#7B2FF7]/30 to-[#06B6D4]/30 shadow-[0_16px_48px_rgba(67,97,238,0.12)]">
                <div className="rounded-2xl bg-white overflow-hidden">
                  <div className="px-5 py-3.5 bg-gradient-to-r from-[#F8F7FF] via-white to-[#F8F7FF] border-b border-slate-200/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#4361EE]" />
                    </div>
                    <div className="text-[11px] font-semibold text-slate-600">
                      SkillBridge AI — Compatibility Inspector
                    </div>
                    <Link
                      href="/jobs"
                      className="text-[11px] font-semibold text-[#4361EE] hover:text-[#7B2FF7] transition-colors"
                    >
                      Open Marketplace →
                    </Link>
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Toggle Portfolio-Verified Skills
                        </label>
                        <span className="text-xs font-semibold text-[#7B2FF7]">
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
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                                isSelected
                                  ? 'bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white shadow-sm'
                                  : 'bg-[#F8F7FF] text-slate-700 border border-slate-200 hover:border-[#4361EE]/40'
                              }`}
                            >
                              {isSelected ? (
                                <Check className="w-3.5 h-3.5 text-cyan-200" />
                              ) : (
                                <Plus className="w-3.5 h-3.5 text-slate-400" />
                              )}
                              {skill}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200/90 bg-[#F8F7FF]/70 p-5 sm:p-6 space-y-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
                        <div>
                          <span className="text-[11px] font-semibold text-[#7B2FF7] uppercase tracking-wider">
                            Role Compatibility Preview
                          </span>
                          <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                            {targetJob.title}
                          </h3>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {targetJob.company_name} · {targetJob.location}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-[#4361EE]/20 shadow-xs self-start sm:self-auto">
                          <div className="text-right">
                            <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                              Match Score
                            </div>
                            <div className="text-2xl font-extrabold bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] bg-clip-text text-transparent leading-tight tabular-nums">
                              {previewMatch.score}%
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                              previewMatch.score >= 80
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : previewMatch.score >= 50
                                ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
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
                                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200"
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
                            <Target className="w-3.5 h-3.5 text-[#EC4899]" />
                            Missing Required Skills ({previewMatch.breakdown.missing_required_skills.length})
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {previewMatch.breakdown.missing_required_skills.map((s) => (
                              <span
                                key={s}
                                className="px-2.5 py-1 rounded-lg bg-pink-50 text-[#EC4899] text-xs font-medium border border-pink-200"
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

                      <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
                        <strong className="text-slate-900">Formula Summary: </strong>
                        {previewMatch.breakdown.explanation}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Showcase Grid */}
      <section id="features" className="py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7B2FF7]">
              Platform Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Built for{' '}
              <span className="bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] bg-clip-text text-transparent">
                transparent technical hiring
              </span>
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
                iconBg: 'bg-[#4361EE]/10 text-[#4361EE] border-[#4361EE]/20',
                cardAccent: 'hover:border-[#4361EE]/40',
              },
              {
                icon: Scale,
                title: 'Deterministic Match Scoring',
                desc: 'Scores combine required skills (55%), evidence tier (25%), preferred skills (15%), and experience (5%) without LLM variance.',
                iconBg: 'bg-[#06B6D4]/10 text-[#06B6D4] border-[#06B6D4]/20',
                cardAccent: 'hover:border-[#06B6D4]/40',
              },
              {
                icon: Sparkles,
                title: 'Grounded Career Advisor',
                desc: 'Ask transition questions and receive structured recommendations backed by O*NET occupational benchmarks and source citations.',
                iconBg: 'bg-[#EC4899]/10 text-[#EC4899] border-[#EC4899]/20',
                cardAccent: 'hover:border-[#EC4899]/40',
              },
              {
                icon: BookOpen,
                title: 'Skill Gap Roadmaps',
                desc: 'Compare verified competencies against any open role and track course completion across curated technical resources.',
                iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
                cardAccent: 'hover:border-emerald-300',
              },
              {
                icon: Building2,
                title: 'Integrated Employer ATS',
                desc: 'Manage job openings, inspect applicant skill dossiers, and move candidates cleanly from Applied to Offer.',
                iconBg: 'bg-[#5B21B6]/10 text-[#5B21B6] border-[#5B21B6]/20',
                cardAccent: 'hover:border-[#5B21B6]/40',
              },
              {
                icon: Lock,
                title: 'Security & Fairness by Design',
                desc: 'Strict SSRF domain whitelisting, zero remote code execution, and demographic-free scoring criteria.',
                iconBg: 'bg-[#7B2FF7]/10 text-[#7B2FF7] border-[#7B2FF7]/20',
                cardAccent: 'hover:border-[#7B2FF7]/40',
              },
            ].map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className={`p-7 rounded-2xl border border-slate-200/80 bg-[#F8F7FF]/40 hover:bg-white transition-all duration-200 hover:-translate-y-1 shadow-[0_2px_10px_rgba(67,97,238,0.03)] hover:shadow-[0_10px_30px_rgba(67,97,238,0.08)] ${feature.cardAccent}`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-5 ${feature.iconBg}`}
                  >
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
      <section id="how-it-works" className="py-20 bg-[#F8F7FF] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4361EE]">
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
                badge: 'from-[#4361EE] to-[#06B6D4]',
              },
              {
                step: '02',
                title: 'Inspect Compatibility',
                desc: 'Browse engineering roles ranked deterministically against your verified skills, with a transparent breakdown of matched and missing items.',
                href: '/jobs',
                cta: 'Explore Jobs',
                badge: 'from-[#7B2FF7] to-[#EC4899]',
              },
              {
                step: '03',
                title: 'Close Gaps & Apply',
                desc: 'Use the Career Advisor and Learning Roadmap to strengthen missing skills, or apply directly with your verified dossier attached.',
                href: '/dashboard',
                cta: 'Go to Dashboard',
                badge: 'from-[#5B21B6] to-[#4361EE]',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-7 border border-slate-200/80 shadow-[0_2px_12px_rgba(67,97,238,0.05)] hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div
                    className={`inline-flex items-center justify-center px-3 py-1 rounded-lg bg-gradient-to-r ${item.badge} text-white font-mono text-xs font-bold shadow-xs`}
                  >
                    STEP {item.step}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4361EE] hover:text-[#7B2FF7] transition-colors"
                >
                  {item.cta} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Audience Highlights */}
      <section className="py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-[#F8F7FF] via-white to-[#EEF2FF] rounded-2xl p-8 sm:p-10 border border-[#4361EE]/20 flex flex-col justify-between shadow-sm">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4361EE] bg-[#4361EE]/10 px-3 py-1 rounded-lg border border-[#4361EE]/20">
                  <Layers className="w-3.5 h-3.5" />
                  For Engineers
                </span>
                <h3 className="text-2xl font-bold text-slate-900">
                  Prove capabilities with real code
                </h3>
                <ul className="space-y-3 text-sm text-slate-700 pt-2">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#4361EE] shrink-0 mt-0.5" />
                    <span>Substantiate technical skills with public GitHub repository citations.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#7B2FF7] shrink-0 mt-0.5" />
                    <span>See exact compatibility math and missing requirements before applying.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#06B6D4] shrink-0 mt-0.5" />
                    <span>Track learning resources mapped to target role gaps.</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#4361EE] to-[#7B2FF7] text-white font-semibold text-xs hover:brightness-110 transition-all shadow-sm"
                >
                  Open Candidate Workspace
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#5B21B6] text-white rounded-2xl p-8 sm:p-10 border border-[#7B2FF7]/30 flex flex-col justify-between shadow-lg">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-200 bg-white/10 px-3 py-1 rounded-lg border border-white/15">
                  <Building2 className="w-3.5 h-3.5" />
                  For Hiring Teams
                </span>
                <h3 className="text-2xl font-bold text-white">
                  Evaluate talent with structured evidence
                </h3>
                <ul className="space-y-3 text-sm text-indigo-100 pt-2">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#06B6D4] shrink-0 mt-0.5" />
                    <span>Inspect verified repository skills alongside every candidate application.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#EC4899] shrink-0 mt-0.5" />
                    <span>Manage applicants across a 6-stage Kanban ATS pipeline.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Monitor pipeline conversion and skill demand analytics in real time.</span>
                  </li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/employer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#5B21B6] font-semibold text-xs hover:bg-slate-100 transition-colors shadow-sm"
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
      <section className="py-20 bg-[#F8F7FF] border-b border-slate-200/70">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#7B2FF7]">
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
                  className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8F7FF]/60 transition-colors"
                    aria-expanded={isOpen}
                  >
                    <span className="text-sm font-semibold text-slate-900">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#7B2FF7]' : ''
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
      <section className="py-16 bg-gradient-to-r from-[#4361EE] via-[#7B2FF7] to-[#5B21B6] text-white relative overflow-hidden">
        <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#EC4899]/25 blur-3xl" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 relative z-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to verify engineering talent with real evidence?
          </h2>
          <p className="text-sm text-indigo-100 max-w-xl mx-auto">
            Create an account, analyze a public GitHub repository, or explore active roles.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/auth"
              className="px-6 py-3 rounded-xl bg-white text-[#4361EE] font-semibold text-sm hover:bg-slate-100 transition-colors shadow-sm"
            >
              Get Started
            </Link>
            <Link
              href="/docs"
              className="px-6 py-3 rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/20 border border-white/25 transition-colors"
            >
              Read Documentation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
