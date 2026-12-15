'use client';

import React, { useState, useEffect } from 'react';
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
import { BarChart3, TrendingUp, Users, Briefcase, Code2, Globe2, ExternalLink } from 'lucide-react';
import type { WorldBankMarketSnapshot } from '@/lib/integrations/worldbank';

const COUNTRY_OPTIONS = [
  { code: 'WLD', label: 'World (Global)' },
  { code: 'USA', label: 'United States' },
  { code: 'GBR', label: 'United Kingdom' },
  { code: 'DEU', label: 'Germany' },
  { code: 'CAN', label: 'Canada' },
  { code: 'IND', label: 'India' },
  { code: 'SGP', label: 'Singapore' },
  { code: 'BGD', label: 'Bangladesh' },
];

export default function AnalyticsPage() {
  const { currentUser, jobs, applications, allCandidateSkills, portfolioAnalyses, isDemoMode } = useApp();
  const [countryCode, setCountryCode] = useState('WLD');
  const [wbData, setWbData] = useState<WorldBankMarketSnapshot | null>(null);
  const [wbLoading, setWbLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setWbLoading(true);
    fetch(`/api/market/worldbank?country=${countryCode}`)
      .then((res) => res.json())
      .then((data) => {
        if (active) setWbData(data);
      })
      .catch(() => {
        if (active) setWbData(null);
      })
      .finally(() => {
        if (active) setWbLoading(false);
      });
    return () => {
      active = false;
    };
  }, [countryCode]);

  const scopedJobs = jobs.filter(
    (j) => (isDemoMode || !j.is_demo) && (isDemoMode || j.employer_id === currentUser.id)
  );
  const scopedJobIds = new Set(scopedJobs.map((j) => j.id));
  const scopedApps = isDemoMode
    ? applications
    : applications.filter((a) => scopedJobIds.has(a.job_id));

  const stageCounts: Record<string, number> = {
    Matched: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };

  for (const a of scopedApps) {
    if (stageCounts[a.status] !== undefined) stageCounts[a.status]++;
  }

  const pipelineData = Object.entries(stageCounts).map(([stage, count]) => ({
    stage,
    candidates: count,
  }));

  const demandMap: Record<string, number> = {};
  for (const j of scopedJobs) {
    for (const sk of j.skills) {
      demandMap[sk.skill_name] = (demandMap[sk.skill_name] || 0) + (sk.is_required ? 2 : 1);
    }
  }

  const supplyMap: Record<string, number> = {};
  for (const sk of allCandidateSkills) {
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
    scopedApps.length > 0
      ? Math.round(scopedApps.reduce((acc, a) => acc + a.match_score, 0) / scopedApps.length)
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
            {scopedJobs.filter((j) => j.is_active).length}
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5 space-y-2">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            <span>Applications</span>
            <Users className="w-4 h-4 text-accent-indigo" />
          </div>
          <div className="text-2xl font-bold font-mono text-ink-primary tabular-nums">
            {scopedApps.length}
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

      {/* Global Labor Market Benchmarks (World Bank Open Data API v2) */}
      <div className="rounded-card bg-surface border border-hairline p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hairline pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-accent-cyan">
              <Globe2 className="w-3.5 h-3.5" />
              <span>Global Macro Benchmark · Separate from Organization Stats</span>
            </div>
            <h3 className="text-base font-semibold text-ink-primary">
              Labor Market Indicators
            </h3>
          </div>

          <select
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            aria-label="Select country for World Bank labor indicators"
            className="px-3.5 py-2 rounded-xl bg-base border border-hairline text-xs font-medium text-ink-primary focus:outline-none focus:border-accent-cyan/60"
          >
            {COUNTRY_OPTIONS.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {wbLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-elevated border border-hairline animate-pulse" />
            ))}
          </div>
        ) : wbData && wbData.indicators.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {wbData.indicators.map((ind) => (
              <div
                key={ind.indicatorId}
                className="p-4 rounded-xl bg-elevated/70 border border-hairline space-y-1.5"
              >
                <div className="text-[11px] text-ink-secondary line-clamp-2 min-h-[32px]">
                  {ind.label}
                </div>
                <div className="text-2xl font-bold font-mono text-ink-primary tabular-nums">
                  {ind.value !== null ? `${ind.value}${ind.unit}` : 'N/A'}
                </div>
                <div className="font-mono text-[10px] text-ink-muted">
                  Year: {ind.year} · {ind.indicatorId}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-ink-secondary">
            {wbData?.error || 'World Bank Open Data indicators are temporarily unavailable.'}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hairline font-mono text-[11px] text-ink-muted">
          <a
            href="https://api.worldbank.org/v2/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-accent-cyan hover:underline"
          >
            Source: {wbData?.source || 'World Bank Open Data API v2'}
            <ExternalLink className="w-3 h-3" />
          </a>
          <span>Last updated: {wbData?.lastUpdated || '—'}</span>
        </div>
      </div>
    </div>
  );
}
