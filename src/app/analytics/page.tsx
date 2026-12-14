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
import { SpotlightCard } from '@/components/ui/SpotlightCard';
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
    if (stageCounts[a.status] !== undefined) stageCounts[a.status]++;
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
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-elevated border border-hairline font-mono text-[11px] text-accent-cyan">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Pipeline Telemetry</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-ink-primary">Analytics</h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SpotlightCard className="p-5 space-y-2">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            <span>Open Roles</span>
            <Briefcase className="w-4 h-4 text-accent-cyan" />
          </div>
          <div className="text-2xl font-bold font-mono text-ink-primary tabular-nums">
            {jobs.filter((j) => j.is_active).length}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5 space-y-2">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            <span>Applications</span>
            <Users className="w-4 h-4 text-accent-indigo" />
          </div>
          <div className="text-2xl font-bold font-mono text-ink-primary tabular-nums">
            {applications.length}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5 space-y-2">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            <span>Avg Match</span>
            <TrendingUp className="w-4 h-4 text-accent-cyan" />
          </div>
          <div className="text-2xl font-bold font-mono text-accent-cyan tabular-nums">
            {avgMatch}%
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5 space-y-2">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            <span>Repos Audited</span>
            <Code2 className="w-4 h-4 text-accent-indigo" />
          </div>
          <div className="text-2xl font-bold font-mono text-ink-primary tabular-nums">
            {portfolioAnalyses.length}
          </div>
        </SpotlightCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-card bg-surface border border-hairline p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-ink-primary">Pipeline Funnel</h3>
            <p className="text-xs text-ink-muted">Applicants by ATS stage</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: '#9496A1' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9496A1' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14141C',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F4F4F6',
                  }}
                />
                <Bar dataKey="candidates" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-card bg-surface border border-hairline p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-ink-primary">
              Skill Demand vs. Verified Supply
            </h3>
            <p className="text-xs text-ink-muted">Role demand vs. verified candidate skills</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={skillComparisonData}
                margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="skill" tick={{ fontSize: 10, fill: '#9496A1' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9496A1' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14141C',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F4F4F6',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="MarketDemand" fill="#6366F1" name="Demand" radius={[6, 6, 0, 0]} />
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
