'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { BarChart3, TrendingUp, Users, Briefcase, Code2 } from 'lucide-react';

export default function AnalyticsPage() {
  const { jobs, applications, candidateSkills, portfolioAnalyses } = useApp();

  const stageCounts: Record<string, number> = {
    Matched: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };

  for (const a of applications) {
    if (stageCounts[a.status] !== undefined) {
      stageCounts[a.status]++;
    }
  }

  const pipelineData = Object.entries(stageCounts).map(([stage, count]) => ({
    stage,
    candidates: count,
  }));

  const demandMap: Record<string, number> = {};
  for (const j of jobs) {
    for (const sk of j.skills) {
      demandMap[sk.skill_name] = (demandMap[sk.skill_name] || 0) + (sk.is_required ? 2 : 1);
    }
  }

  const supplyMap: Record<string, number> = {};
  for (const sk of candidateSkills) {
    supplyMap[sk.skill_name] =
      (supplyMap[sk.skill_name] || 0) + (sk.verification_level === 'Portfolio-Supported' ? 2 : 1);
  }

  const skillComparisonData = Object.keys(demandMap)
    .slice(0, 6)
    .map((skill) => ({
      skill,
      MarketDemand: demandMap[skill] || 0,
      CandidateSupply: supplyMap[skill] || 0,
    }));

  const avgMatch =
    applications.length > 0
      ? Math.round(applications.reduce((acc, a) => acc + a.match_score, 0) / applications.length)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Violet & Electric Blue Identity Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#7B2FF7] via-[#5B21B6] to-[#4361EE] text-white p-6 sm:p-8 shadow-[0_10px_28px_rgba(123,47,247,0.2)] space-y-2 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-10 -bottom-10 w-52 h-52 rounded-full bg-[#06B6D4]/25 blur-2xl" />
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/20">
          <BarChart3 className="w-3.5 h-3.5" />
          Recruitment Analytics
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight relative z-10">
          Marketplace &amp; Pipeline Metrics
        </h1>
        <p className="text-xs sm:text-sm text-indigo-100 max-w-2xl relative z-10">
          Operational metrics computed across active job postings, candidate skill verifications, and ATS stages.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 border-t-2 border-t-[#4361EE] shadow-[0_2px_10px_rgba(67,97,238,0.04)] space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Open Roles</span>
            <span className="w-8 h-8 rounded-lg bg-[#4361EE]/10 text-[#4361EE] flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-slate-900 tabular-nums">
            {jobs.filter((j) => j.is_active).length}
          </div>
          <div className="text-xs text-slate-500">Active marketplace positions</div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 border-t-2 border-t-[#7B2FF7] shadow-[0_2px_10px_rgba(123,47,247,0.04)] space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Applications</span>
            <span className="w-8 h-8 rounded-lg bg-[#7B2FF7]/10 text-[#7B2FF7] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-slate-900 tabular-nums">{applications.length}</div>
          <div className="text-xs text-slate-500">Tracked across ATS stages</div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 border-t-2 border-t-[#06B6D4] shadow-[0_2px_10px_rgba(6,182,212,0.04)] space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Average Match Score</span>
            <span className="w-8 h-8 rounded-lg bg-[#06B6D4]/10 text-[#06B6D4] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-[#06B6D4] tabular-nums">{avgMatch}%</div>
          <div className="text-xs text-slate-500">Mean applicant compatibility</div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 border-t-2 border-t-[#EC4899] shadow-[0_2px_10px_rgba(236,72,153,0.04)] space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Analyzed Repositories</span>
            <span className="w-8 h-8 rounded-lg bg-[#EC4899]/10 text-[#EC4899] flex items-center justify-center">
              <Code2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-3xl font-bold text-slate-900 tabular-nums">
            {portfolioAnalyses.length}
          </div>
          <div className="text-xs text-slate-500">Verified portfolio records</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(67,97,238,0.05)] space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Pipeline Stage Distribution</h3>
            <p className="text-xs text-slate-500">
              Candidate volume across each recruitment stage.
            </p>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f0fb" />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e1b4b',
                    color: '#fff',
                    borderRadius: '10px',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="candidates" fill="#7B2FF7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-[0_2px_12px_rgba(67,97,238,0.05)] space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              Skill Demand vs. Verified Supply
            </h3>
            <p className="text-xs text-slate-500">
              Employer role requirements compared against verified candidate skills.
            </p>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={skillComparisonData}
                margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f0fb" />
                <XAxis dataKey="skill" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e1b4b',
                    color: '#fff',
                    borderRadius: '10px',
                    border: 'none',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar
                  dataKey="MarketDemand"
                  fill="#4361EE"
                  name="Role Demand"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="CandidateSupply"
                  fill="#06B6D4"
                  name="Verified Supply"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
