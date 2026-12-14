'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/components/ui/Toast';
import { VerificationBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import {
  MapPin,
  Github,
  Globe,
  Clock,
  Trash2,
  Edit3,
  Check,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

export default function ProfilePage() {
  const {
    currentUser,
    updateCurrentUser,
    candidateSkills,
    addCandidateSkill,
    removeCandidateSkill,
    portfolioAnalyses,
  } = useApp();
  const { toast } = useToast();

  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(currentUser.full_name);
  const [headline, setHeadline] = useState(currentUser.headline || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [location, setLocation] = useState(currentUser.location || '');
  const [githubUrl, setGithubUrl] = useState(currentUser.github_url || '');
  const [portfolioUrl, setPortfolioUrl] = useState(currentUser.portfolio_url || '');
  const [experienceYears, setExperienceYears] = useState(currentUser.experience_years);
  const [targetRolesInput, setTargetRolesInput] = useState(currentUser.target_roles.join(', '));

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState<
    'frontend' | 'backend' | 'ai_ml' | 'devops' | 'database' | 'general'
  >('ai_ml');

  useEffect(() => {
    setFullName(currentUser.full_name);
    setHeadline(currentUser.headline || '');
    setBio(currentUser.bio || '');
    setLocation(currentUser.location || '');
    setGithubUrl(currentUser.github_url || '');
    setPortfolioUrl(currentUser.portfolio_url || '');
    setExperienceYears(currentUser.experience_years);
    setTargetRolesInput(currentUser.target_roles.join(', '));
  }, [currentUser]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      full_name: fullName,
      headline,
      bio,
      location,
      github_url: githubUrl,
      portfolio_url: portfolioUrl,
      experience_years: Number(experienceYears),
      target_roles: targetRolesInput
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
    });
    setIsEditing(false);
    toast({ title: 'Profile updated', variant: 'success' });
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    addCandidateSkill({
      profile_id: currentUser.id,
      skill_name: newSkillName.trim(),
      category: newSkillCategory,
      verification_level: 'Self-Reported',
      confidence: 0.5,
      evidence_count: 0,
    });

    toast({ title: `Added ${newSkillName.trim()}`, variant: 'info' });
    setNewSkillName('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Public Profile Card */}
      <SpotlightCard className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-hairline">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-elevated border border-hairline text-accent-cyan font-mono font-bold text-xl flex items-center justify-center">
              {currentUser.full_name[0] || 'U'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-ink-primary tracking-tight">
                  {currentUser.full_name}
                </h1>
                <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-elevated border border-hairline text-accent-cyan">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary">{currentUser.headline}</p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setIsEditing(!isEditing)}
          >
            <Edit3 className="w-3.5 h-3.5" />
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </Button>
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                  required
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min="0"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  GitHub URL
                </label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Portfolio URL
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                  Target Roles (comma-separated)
                </label>
                <input
                  type="text"
                  value={targetRolesInput}
                  onChange={(e) => setTargetRolesInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-1">
                Summary
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <Check className="w-3.5 h-3.5" />
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed max-w-3xl">
              {currentUser.bio || 'No summary added yet.'}
            </p>
            <div className="flex flex-wrap items-center gap-6 font-mono text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-accent-cyan" />
                {currentUser.location || 'Remote'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-accent-indigo" />
                {currentUser.experience_years}y exp
              </span>
              {currentUser.github_url && (
                <a
                  href={currentUser.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-accent-cyan hover:underline"
                >
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </a>
              )}
              {currentUser.portfolio_url && (
                <a
                  href={currentUser.portfolio_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-accent-cyan hover:underline"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Website
                </a>
              )}
            </div>
          </div>
        )}
      </SpotlightCard>

      {/* Evidence Links */}
      <div className="rounded-card bg-surface border border-hairline p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-primary">
            Verified Repository Evidence ({portfolioAnalyses.length})
          </h2>
          <Link href="/analyzer" className="font-mono text-xs text-accent-cyan hover:underline">
            + Analyze repo
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {portfolioAnalyses.map((pa) => (
            <a
              key={pa.id}
              href={pa.repo_url}
              target="_blank"
              rel="noreferrer"
              className="p-4 rounded-xl bg-elevated/60 border border-hairline hover:border-accent-cyan/40 transition-colors flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="font-mono text-xs font-semibold text-ink-primary truncate">
                  {pa.repo_name}
                </div>
                <div className="font-mono text-[11px] text-ink-muted mt-0.5">
                  {pa.language} · {pa.evidence.length} citations
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-accent-cyan shrink-0" />
            </a>
          ))}
        </div>
      </div>

      {/* Skills Matrix */}
      <div className="rounded-card bg-surface border border-hairline p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-accent-cyan" />
              Technical Skills ({candidateSkills.length})
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Verified skills carry full weight in job compatibility scoring.
            </p>
          </div>

          <form onSubmit={handleAddSkill} className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Add skill..."
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-base border border-hairline text-xs text-ink-primary focus:outline-none focus:border-accent-cyan/60"
            />
            <select
              value={newSkillCategory}
              onChange={(e) =>
                setNewSkillCategory(
                  e.target.value as
                    | 'frontend'
                    | 'backend'
                    | 'ai_ml'
                    | 'devops'
                    | 'database'
                    | 'general'
                )
              }
              aria-label="Skill category"
              className="px-2.5 py-1.5 rounded-lg bg-base border border-hairline text-xs text-ink-primary"
            >
              <option value="ai_ml">AI / ML</option>
              <option value="backend">Backend</option>
              <option value="frontend">Frontend</option>
              <option value="devops">DevOps</option>
              <option value="database">Database</option>
              <option value="general">General</option>
            </select>
            <Button type="submit" size="sm">
              Add
            </Button>
          </form>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {candidateSkills.map((skill) => (
            <div
              key={skill.id}
              className="p-3.5 rounded-xl bg-elevated/60 border border-hairline flex items-center justify-between gap-2"
            >
              <div className="space-y-1.5 truncate">
                <div className="text-xs font-semibold text-ink-primary truncate">
                  {skill.skill_name}
                </div>
                <VerificationBadge
                  level={skill.verification_level}
                  confidence={skill.confidence}
                />
              </div>

              <button
                type="button"
                onClick={() => removeCandidateSkill(skill.id)}
                className="p-1.5 text-ink-muted hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                aria-label={`Remove ${skill.skill_name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
