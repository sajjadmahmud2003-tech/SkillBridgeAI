'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { RAGCareerResponse } from '@/types';
import {
  Sparkles,
  Send,
  ExternalLink,
  Target,
  FileCheck2,
  CheckCircle2,
  Lightbulb,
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
  const [error, setError] = useState<string | null>(null);

  const suggestedPrompts = [
    'What skills am I missing to transition into an AI Engineer role?',
    'Which portfolio projects should I build next to demonstrate vector search competency?',
    'How do my verified skills align with O*NET standards for software engineers?',
    'Which learning resources should I prioritize this quarter?',
  ];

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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Purple & Pink Identity Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#7B2FF7] via-[#9333EA] to-[#EC4899] text-white p-6 sm:p-8 shadow-[0_10px_28px_rgba(123,47,247,0.22)] space-y-2 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-white/15 blur-2xl" />
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/20">
          <Sparkles className="w-3.5 h-3.5" />
          Career Intelligence
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight relative z-10">
          AI Career Advisor
        </h1>
        <p className="text-xs sm:text-sm text-pink-100 max-w-2xl relative z-10">
          Ask questions about skill gaps, role transitions, or portfolio projects. Recommendations are grounded in indexed occupational standards and technical architecture guides.
        </p>
      </div>

      {/* Prompt Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-[#7B2FF7]/20 shadow-[0_2px_12px_rgba(123,47,247,0.05)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
              Target Career Track
            </label>
            <p className="text-xs text-slate-500">
              Retrieval and gap analysis adapt to your selected target role.
            </p>
          </div>
          <select
            value={selectedTargetRole}
            onChange={(e) => setSelectedTargetRole(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-[#F8F7FF] focus:outline-none focus:ring-2 focus:ring-[#7B2FF7]/40"
          >
            <option value="Junior AI Engineer">Junior AI Engineer (RAG &amp; LLM Systems)</option>
            <option value="Full-Stack AI Application Engineer">Full-Stack AI Application Engineer</option>
            <option value="Senior Machine Learning Systems Engineer">Senior ML Systems Engineer</option>
            <option value="Computer Vision Specialist">Computer Vision Specialist</option>
            <option value="MLOps & Infrastructure Engineer">MLOps &amp; Infrastructure Engineer</option>
          </select>
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
            Your Question
          </label>
          <textarea
            rows={3}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask about technical prerequisites, missing skills, or recommended projects..."
            className="w-full p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#7B2FF7]/40 focus:border-[#7B2FF7] text-sm text-slate-900 bg-[#F8F7FF]/50"
          />

          <div className="flex justify-end sm:justify-start">
            <button
              type="button"
              onClick={() => handleAsk()}
              disabled={isLoading || !question.trim()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7B2FF7] to-[#EC4899] text-white font-semibold text-xs hover:brightness-110 shadow-[0_4px_14px_rgba(123,47,247,0.28)] disabled:opacity-50 transition-all"
            >
              {isLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Retrieving Sources...
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  Get Career Guidance
                </>
              )}
            </button>
          </div>
        </div>

        <div>
          <span className="text-xs text-slate-500 font-medium block mb-2">Suggested prompts:</span>
          <div className="flex flex-wrap gap-2">
            {suggestedPrompts.map((sq, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setQuestion(sq);
                  handleAsk(sq);
                }}
                className="text-xs px-3 py-1.5 rounded-lg bg-[#F8F7FF] text-[#5B21B6] border border-[#7B2FF7]/15 hover:bg-[#7B2FF7]/10 transition-colors text-left"
              >
                {sq}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Results */}
      {adviceResult && (
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-[0_4px_20px_rgba(123,47,247,0.06)] space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Guidance for {selectedTargetRole}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Source-Grounded
            </span>
          </div>

          <div className="text-slate-800 text-sm leading-relaxed whitespace-pre-line bg-[#F8F7FF] p-6 rounded-xl border border-[#7B2FF7]/15">
            {adviceResult.answer}
          </div>

          {adviceResult.missing_skills.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
                <Target className="w-4 h-4 text-[#EC4899]" />
                Skill Gaps for {selectedTargetRole}
              </h3>
              <div className="flex flex-wrap gap-2">
                {adviceResult.missing_skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-lg bg-pink-50 text-[#EC4899] text-xs font-semibold border border-pink-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {adviceResult.recommended_projects.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#7B2FF7]" />
                Recommended Portfolio Projects
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adviceResult.recommended_projects.map((proj, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-xl border border-[#7B2FF7]/20 bg-[#F8F7FF]/60 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{proj.title}</h4>
                      <span className="text-[10px] bg-[#7B2FF7]/10 text-[#7B2FF7] border border-[#7B2FF7]/20 px-2 py-0.5 rounded-md font-semibold shrink-0">
                        {proj.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200/70">
                      {proj.skills_demonstrated.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded-md bg-white text-slate-700 text-[11px] font-medium border border-slate-200"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#4361EE]" />
              Referenced Sources ({adviceResult.citations.length})
            </h3>
            <div className="space-y-2">
              {adviceResult.citations.map((cite) => (
                <div
                  key={cite.source_id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-900 flex items-center gap-2">
                      <span>{cite.title}</span>
                      <span className="text-[10px] uppercase font-semibold text-[#7B2FF7] bg-[#7B2FF7]/10 px-1.5 py-0.5 rounded">
                        {cite.source_type}
                      </span>
                    </div>
                    <div className="text-slate-500 text-[11px]">{cite.relevant_excerpt}</div>
                  </div>

                  {cite.url && (
                    <a
                      href={cite.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#4361EE] hover:text-[#7B2FF7] hover:underline font-semibold shrink-0"
                    >
                      View Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
