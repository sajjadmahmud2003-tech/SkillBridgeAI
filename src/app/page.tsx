'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  ArrowRight,
  Code2,
  Github,
  CheckCircle2,
  Terminal,
  Scale,
  Sparkles,
  Building2,
} from 'lucide-react';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { SpotlightCard } from '@/components/ui/SpotlightCard';

const DEMO_SCENARIOS = [
  {
    url: 'https://github.com/tiangolo/fastapi',
    repo: 'tiangolo/fastapi',
    score: 94,
    skills: [
      { name: 'Python', conf: '98%' },
      { name: 'FastAPI', conf: '96%' },
      { name: 'Pydantic', conf: '93%' },
      { name: 'Docker', conf: '88%' },
    ],
    matchRole: 'Senior Backend AI Engineer · 94% match',
  },
  {
    url: 'https://github.com/vercel/next.js',
    repo: 'vercel/next.js',
    score: 92,
    skills: [
      { name: 'TypeScript', conf: '99%' },
      { name: 'Next.js', conf: '97%' },
      { name: 'React', conf: '95%' },
      { name: 'Node.js', conf: '90%' },
    ],
    matchRole: 'Staff Full-Stack AI Engineer · 92% match',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Connect real repository evidence',
    body: 'Submit any public GitHub repository. SkillBridge AI inspects metadata, manifests, and README architecture passively without executing untrusted code.',
    meta: 'SSRF-guarded · Zero RCE · GitHub REST v3',
  },
  {
    step: '02',
    title: 'Separate proof from self-claims',
    body: 'Each extracted technology receives a confidence score, file citation, and verification tier—Portfolio-Supported vs. Self-Reported.',
    meta: 'File-level citations · Confidence meters',
  },
  {
    step: '03',
    title: 'Match deterministically',
    body: 'Roles are ranked using an auditable 4-factor formula (55% required skills, 25% evidence, 15% preferred, 5% experience) with zero demographic bias.',
    meta: 'Reproducible · Explainable · Auditable',
  },
];

export default function LandingPage() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(DEMO_SCENARIOS[0].url.length);
  const [phase, setPhase] = useState<'typing' | 'scanning' | 'verified'>('verified');
  const [hasLoopedOnce, setHasLoopedOnce] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [activeStoryStep, setActiveStoryStep] = useState(0);

  useEffect(() => {
    const onVisibility = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // ~8s looping interactive hero demo, starting in verified state on initial paint
  useEffect(() => {
    if (!isTabVisible) return;

    if (!hasLoopedOnce && scenarioIdx === 0) {
      const firstHoldTimer = setTimeout(() => {
        setHasLoopedOnce(true);
        setScenarioIdx(1);
      }, 4500);
      return () => clearTimeout(firstHoldTimer);
    }

    const current = DEMO_SCENARIOS[scenarioIdx];
    setTypedChars(0);
    setPhase('typing');

    const typeInterval = setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= current.url.length) {
          clearInterval(typeInterval);
          return prev;
        }
        return prev + 2;
      });
    }, 35);

    const scanTimer = setTimeout(() => setPhase('scanning'), 1400);
    const verifiedTimer = setTimeout(() => setPhase('verified'), 2800);
    const nextTimer = setTimeout(() => {
      setScenarioIdx((prev) => (prev + 1) % DEMO_SCENARIOS.length);
    }, 8000);

    return () => {
      clearInterval(typeInterval);
      clearTimeout(scanTimer);
      clearTimeout(verifiedTimer);
      clearTimeout(nextTimer);
    };
  }, [scenarioIdx, isTabVisible, hasLoopedOnce]);

  const scenario = DEMO_SCENARIOS[scenarioIdx];
  const typedUrl = scenario.url.slice(0, typedChars);

  return (
    <div className="bg-base text-ink-primary overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative pt-16 pb-24 sm:pt-24 sm:pb-28 border-b border-hairline overflow-hidden">
        {/* Subtle Precision Grid + Slow Light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_15%,#000_55%,transparent_100%)]"
        />
        {isTabVisible && (
          <motion.div
            aria-hidden="true"
            animate={{ x: [-120, 120, -120], opacity: [0.22, 0.35, 0.22] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[560px] h-[280px] rounded-full bg-gradient-to-r from-[#6366F1]/25 via-[#06B6D4]/25 to-transparent blur-[90px]"
          />
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-hairline font-mono text-[11px] text-ink-secondary"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-accent-cyan" />
              <span>Skills you can prove, not just claim.</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="text-4xl sm:text-5xl lg:text-[64px] font-bold tracking-[-0.035em] leading-[1.06] text-ink-primary"
            >
              Engineering hiring,{' '}
              <span className="bg-gradient-to-r from-[#6366F1] to-[#06B6D4] bg-clip-text text-transparent">
                anchored in code.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="text-base sm:text-lg text-ink-secondary max-w-2xl mx-auto leading-relaxed"
            >
              Verify technical skills from public GitHub repositories, score job compatibility with deterministic math, and plan transitions grounded in O*NET standards.
            </motion.p>

            {/* Dual CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2"
            >
              <Link
                href="/analyzer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#06B6D4] text-white font-medium text-sm hover:brightness-110 shadow-[0_8px_28px_-6px_rgba(6,182,212,0.5)] hover:-translate-y-0.5 transition-all"
              >
                <Code2 className="w-4 h-4" />
                I&apos;m a Candidate
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/employer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-surface text-ink-primary font-medium text-sm border border-hairline hover:border-white/20 hover:bg-elevated transition-all"
              >
                <Building2 className="w-4 h-4 text-accent-cyan" />
                I&apos;m an Employer
              </Link>
            </motion.div>

            <div className="pt-2 font-mono text-[11px] text-ink-muted flex items-center justify-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-accent-cyan" />
              <span>Verified from real GitHub evidence · Zero black-box ranking</span>
            </div>
          </div>

          {/* Live Looping Interactive Product Demo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="mt-14 max-w-4xl mx-auto"
          >
            <div className="border-gradient-subtle rounded-panel bg-surface shadow-2xl overflow-hidden">
              {/* Browser Chrome */}
              <div className="px-4 py-3 bg-elevated/80 border-b border-hairline flex items-center justify-between gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                </div>
                <div className="flex-1 max-w-md mx-auto px-3 py-1 rounded-md bg-base border border-hairline font-mono text-[11px] text-ink-secondary flex items-center gap-2 truncate">
                  <Github className="w-3 h-3 text-ink-muted shrink-0" />
                  <span className="truncate">{typedUrl || 'https://github.com/...'}</span>
                  {phase === 'typing' && (
                    <span className="inline-block w-1.5 h-3.5 bg-accent-cyan animate-pulse shrink-0" />
                  )}
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-accent-cyan hidden sm:inline">
                  {phase === 'typing'
                    ? 'Preview · Input'
                    : phase === 'scanning'
                    ? 'Preview · Scanning'
                    : 'Preview · Verified'}
                </span>
              </div>

              {/* Scan Body */}
              <div className="relative p-6 sm:p-8 min-h-[260px] flex flex-col justify-between gap-6">
                {phase === 'scanning' && (
                  <motion.div
                    initial={{ top: 0 }}
                    animate={{ top: '100%' }}
                    transition={{ duration: 1.25, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-accent-cyan to-transparent shadow-[0_0_16px_rgba(6,182,212,0.8)] z-20"
                  />
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                      <Terminal className="w-3.5 h-3.5 text-accent-cyan" />
                      <span>{scenario.repo}</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-semibold text-ink-primary tracking-tight">
                      {phase === 'verified'
                        ? 'Repository Evidence Verified'
                        : phase === 'scanning'
                        ? 'Inspecting AST & README...'
                        : 'Awaiting repository target...'}
                    </h2>
                    <p className="font-mono text-xs text-ink-secondary">
                      {phase === 'verified'
                        ? scenario.matchRole
                        : 'Deterministic skill extraction pipeline active'}
                    </p>
                  </div>

                  <div className="shrink-0 self-start sm:self-center">
                    <ScoreRing
                      score={phase === 'verified' ? scenario.score : phase === 'scanning' ? 42 : 0}
                      size={88}
                      label="Score"
                    />
                  </div>
                </div>

                {/* Pop-in Verified Skill Chips */}
                <div className="pt-4 border-t border-hairline">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-3">
                    Extracted Competencies
                  </div>
                  <div className="flex flex-wrap gap-2.5 min-h-[34px]">
                    <AnimatePresence mode="popLayout">
                      {phase === 'verified' &&
                        scenario.skills.map((sk, idx) => (
                          <motion.div
                            key={`${scenario.repo}-${sk.name}`}
                            initial={{ opacity: 0, scale: 0.9, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ duration: 0.25, delay: idx * 0.08 }}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-elevated border border-accent-cyan/30 text-xs font-medium text-ink-primary"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-accent-cyan" />
                            <span>{sk.name}</span>
                            <span className="font-mono text-[10px] text-accent-cyan">
                              {sk.conf}
                            </span>
                          </motion.div>
                        ))}
                    </AnimatePresence>
                    {phase !== 'verified' && (
                      <span className="font-mono text-xs text-ink-muted">
                        {phase === 'scanning'
                          ? 'Parsing manifests and source structure...'
                          : 'Initializing verification sequence...'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Sticky 3-Step Storytelling: How It Works */}
      <section id="how-it-works" className="py-20 sm:py-24 border-b border-hairline bg-surface/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Sticky Left Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <span className="font-mono text-[11px] uppercase tracking-wider text-accent-cyan">
                How it works
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink-primary leading-tight">
                Three steps from code to verified match.
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Every stage replaces opaque resume keyword filtering with verifiable repository artifacts and reproducible math.
              </p>
              <div className="pt-2">
                <Link
                  href="/analyzer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-accent-cyan hover:underline"
                >
                  Try the Portfolio Analyzer <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Right Steps */}
            <div className="lg:col-span-7 space-y-5">
              {HOW_IT_WORKS_STEPS.map((item, idx) => (
                <motion.div
                  key={item.step}
                  onViewportEnter={() => setActiveStoryStep(idx)}
                  viewport={{ amount: 0.6 }}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                >
                  <SpotlightCard
                    className={`p-6 sm:p-7 transition-colors ${
                      activeStoryStep === idx ? 'border-accent-cyan/40' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <span className="font-mono text-xs font-bold text-accent-cyan px-2 py-0.5 rounded bg-elevated border border-hairline">
                        {item.step}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">{item.meta}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-ink-primary mb-2">{item.title}</h3>
                    <p className="text-sm text-ink-secondary leading-relaxed">{item.body}</p>
                  </SpotlightCard>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="py-20 border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SpotlightCard className="p-6 space-y-3">
              <Code2 className="w-5 h-5 text-accent-cyan" />
              <h3 className="text-base font-semibold text-ink-primary">Portfolio Analyzer</h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Extracts verified technologies with confidence meters, README citations, and domain breakdown charts.
              </p>
              <Link
                href="/analyzer"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-cyan hover:underline pt-1"
              >
                Open Analyzer <ArrowRight className="w-3 h-3" />
              </Link>
            </SpotlightCard>

            <SpotlightCard className="p-6 space-y-3">
              <Scale className="w-5 h-5 text-accent-indigo" />
              <h3 className="text-base font-semibold text-ink-primary">Deterministic Matching</h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Inspect every match score factor—required skills, evidence multiplier, preferred skills, and experience.
              </p>
              <Link
                href="/jobs"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-cyan hover:underline pt-1"
              >
                Explore Marketplace <ArrowRight className="w-3 h-3" />
              </Link>
            </SpotlightCard>

            <SpotlightCard className="p-6 space-y-3">
              <Sparkles className="w-5 h-5 text-accent-cyan" />
              <h3 className="text-base font-semibold text-ink-primary">Grounded Career Advisor</h3>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Receive transition guidance and learning roadmaps grounded in O*NET 15-1251.00 standards.
              </p>
              <Link
                href="/advisor"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-cyan hover:underline pt-1"
              >
                Consult Advisor <ArrowRight className="w-3 h-3" />
              </Link>
            </SpotlightCard>
          </div>
        </div>
      </section>
    </div>
  );
}
