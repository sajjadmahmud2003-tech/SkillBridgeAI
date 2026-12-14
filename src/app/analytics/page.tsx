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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <BarChart3 className="w-3.5 h-3.5 text-blue-600" />
          Recruitment Analytics
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Marketplace &amp; Pipeline Metrics
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Operational metrics computed across active job postings, candidate skill verifications, and ATS stages.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Open Roles</span>
            <Briefcase className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900">
            {jobs.filter((j) => j.is_active).length}
          </div>
          <div className="text-xs text-slate-500">Active marketplace positions</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Applications</span>
            <Users className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-3xl font-bold text-slate-900">{applications.length}</div>
          <div className="text-xs text-slate-500">Tracked across ATS stages</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Average Match Score</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-bold text-emerald-600">{avgMatch}%</div>
          <div className="text-xs text-slate-500">Mean applicant compatibility</div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Analyzed Repositories</span>
            <Code2 className="w-4 h-4 text-slate-700" />
          </div>
          <div className="text-3xl font-bold text-slate-900">{portfolioAnalyses.length}</div>
          <div className="text-xs text-slate-500">Verified portfolio records</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Pipeline Stage Distribution</h3>
            <p className="text-xs text-slate-500">
              Candidate volume across each recruitment stage.
            </p>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    color: '#fff',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="candidates" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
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
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="skill" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    color: '#fff',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar
                  dataKey="MarketDemand"
                  fill="#0f172a"
                  name="Role Demand"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="CandidateSupply"
                  fill="#0891b2"
                  name="Verified Supply"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
