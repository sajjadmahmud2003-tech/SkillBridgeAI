'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { RAGCareerResponse } from '@/types';
import { Button } from '@/components/ui/Button';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import {
  Sparkles,
  Send,
  ExternalLink,
  Target,
  FileCheck2,
  CheckCircle2,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react';

export default function CareerAdvisorPage() {
  const { currentUser, candidateSkills } = useApp();
  const [selectedTargetRole, setSelectedTargetRole] = useState(
    currentUser.target_roles[0] || 'AI Engineer'
  );
  const [question, setQuestion] = useState(
    'What skills am I missing to transition from my current background into my target role?'
  );
  const [isLoading, setIsLoading] = useState(false);
  const [adviceResult, setAdviceResult] = useState<RAGCareerResponse | null>(null);
  const [streamedChars, setStreamedChars] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const suggestedPrompts = [
    'What skills am I missing to transition into an AI Engineer role?',
    'Which portfolio projects prove vector search competency?',
    'How do my verified skills align with O*NET 15-1251.00?',
    'Which learning resources should I prioritize this quarter?',
  ];

  // Smooth progressive text reveal when adviceResult arrives
  useEffect(() => {
    if (!adviceResult) return;
    setStreamedChars(0);
    const total = adviceResult.answer.length;
    const interval = setInterval(() => {
      setStreamedChars((prev) => {
        if (prev >= total) {
          clearInterval(interval);
          return total;
        }
        return Math.min(total, prev + 24);
      });
    }, 16);
    return () => clearInterval(interval);
  }, [adviceResult]);

  const handleAsk = async (customPrompt?: string) => {
    const q = customPrompt || question;
    if (!q.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/career/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          targetRole: selectedTargetRole,
          candidateSkills,
          experienceYears: currentUser.experience_years,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate career advice.');
      }

      setAdviceResult(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'An error occurred while generating career advice.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const verifiedSkillNames = candidateSkills
    .filter((s) => s.verification_level !== 'Self-Reported')
    .map((s) => s.skill_name);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-elevated border border-hairline font-mono text-[11px] text-accent-cyan">
          <Sparkles className="w-3.5 h-3.5" />
          <span>RAG Career Intelligence</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-primary">Career Advisor</h1>
        <p className="text-sm text-ink-secondary max-w-2xl">
          Grounded career guidance anchored to your verified GitHub skills and O*NET occupational standards.
        </p>
      </div>

      {/* Chat Prompt Panel */}
      <div className="border-gradient-subtle rounded-panel bg-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
          <div>
            <label className="font-mono text-[11px] uppercase tracking-wider text-ink-muted block">
              Target Track
            </label>
            <p className="text-xs text-ink-secondary mt-0.5">
              Vector retrieval adapts to your target engineering role.
            </p>
          </div>
          <select
            value={selectedTargetRole}
            onChange={(e) => setSelectedTargetRole(e.target.value)}
            aria-label="Select target career track"
            className="px-3.5 py-2 rounded-xl bg-base border border-hairline text-xs font-medium text-ink-primary focus:outline-none focus:border-accent-cyan/60"
          >
            <option value="Junior AI Engineer">Junior AI Engineer (RAG &amp; LLM Systems)</option>
            <option value="Full-Stack AI Application Engineer">Full-Stack AI Application Engineer</option>
            <option value="Senior Machine Learning Systems Engineer">Senior ML Systems Engineer</option>
            <option value="Computer Vision Specialist">Computer Vision Specialist</option>
            <option value="MLOps & Infrastructure Engineer">MLOps &amp; Infrastructure Engineer</option>
          </select>
        </div>

        <div className="space-y-3">
          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about skill gaps, architecture projects, or career transitions..."
            className="w-full p-3.5 rounded-xl bg-base border border-hairline text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent-cyan/60"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-ink-muted">
              <ShieldCheck className="w-3.5 h-3.5 text-accent-cyan" />
              <span>Context: {verifiedSkillNames.length} verified skills</span>
            </div>

            <Button
              type="button"
              onClick={() => handleAsk()}
              disabled={isLoading || !question.trim()}
            >
              {isLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Retrieving sources...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Ask Advisor
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-hairline">
          {suggestedPrompts.map((sq) => (
            <button
              key={sq}
              type="button"
              onClick={() => {
                setQuestion(sq);
                handleAsk(sq);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-elevated border border-hairline text-ink-secondary hover:text-ink-primary hover:border-accent-cyan/40 transition-colors text-left"
            >
              {sq}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Streaming Response Output */}
      {adviceResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-panel bg-surface border border-hairline p-6 sm:p-8 space-y-6"
        >
          {/* Grounded in verified skills chips */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-accent-cyan mr-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Grounded in your verified skills:
              </span>
              {verifiedSkillNames.slice(0, 5).map((sk) => (
                <span
                  key={sk}
                  className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/25 font-mono text-[10px] text-accent-cyan"
                >
                  {sk}
                </span>
              ))}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
              {selectedTargetRole}
            </span>
          </div>

          <div className="text-sm text-ink-primary leading-relaxed whitespace-pre-line bg-base p-5 rounded-xl border border-hairline">
            {adviceResult.answer.slice(0, streamedChars)}
            {streamedChars < adviceResult.answer.length && (
              <span className="inline-block w-1.5 h-4 bg-accent-cyan ml-0.5 align-middle animate-pulse" />
            )}
          </div>

          {adviceResult.missing_skills.length > 0 && (
            <div className="space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                Missing Competencies
              </div>
              <div className="flex flex-wrap gap-2">
                {adviceResult.missing_skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-elevated border border-hairline font-mono text-xs text-ink-secondary"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {adviceResult.recommended_projects.length > 0 && (
            <div className="space-y-3">
              <div className="font-mono text-[11px] uppercase tracking-wider text-accent-cyan flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" />
                Recommended Proof Projects
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adviceResult.recommended_projects.map((proj, idx) => (
                  <SpotlightCard key={idx} className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-ink-primary text-sm">{proj.title}</h4>
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-elevated border border-hairline text-accent-cyan shrink-0">
                        {proj.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-ink-secondary leading-relaxed">{proj.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-hairline">
                      {proj.skills_demonstrated.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded bg-base border border-hairline font-mono text-[10px] text-ink-secondary"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2.5 pt-2 border-t border-hairline">
            <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <FileCheck2 className="w-3.5 h-3.5 text-accent-indigo" />
              Cited Sources ({adviceResult.citations.length})
            </div>
            <div className="space-y-2">
              {adviceResult.citations.map((cite) => (
                <div
                  key={cite.source_id}
                  className="p-3.5 rounded-xl bg-base border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-medium text-ink-primary flex items-center gap-2">
                      <span>{cite.title}</span>
                      <span className="font-mono text-[10px] uppercase text-accent-cyan bg-elevated px-1.5 py-0.5 rounded border border-hairline">
                        {cite.source_type}
                      </span>
                    </div>
                    <div className="text-ink-muted text-[11px]">{cite.relevant_excerpt}</div>
                  </div>
                  {cite.url && (
                    <a
                      href={cite.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-accent-cyan hover:underline shrink-0"
                    >
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
