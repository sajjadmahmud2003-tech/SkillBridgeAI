'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  UserProfile,
  CandidateSkill,
  Job,
  JobApplication,
  LearningResource,
  PortfolioAnalysis,
  ApplicationStage,
  MatchBreakdown,
} from '@/types';
import {
  DEMO_PROFILES,
  DEMO_CANDIDATE_SKILLS,
  DEMO_JOBS,
  DEMO_APPLICATIONS,
  DEMO_LEARNING_RESOURCES,
  DEMO_PORTFOLIO_ANALYSIS,
} from '@/lib/demo-data';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { calculateJobMatch } from '@/lib/matching';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const GUEST_USER: UserProfile = {
  id: '',
  role: 'candidate',
  full_name: 'Guest',
  headline: '',
  bio: '',
  location: '',
  github_url: '',
  portfolio_url: '',
  target_roles: [],
  experience_years: 0,
  created_at: '',
};

const LEGACY_STORAGE_KEYS = [
  'sb_current_user',
  'sb_skills',
  'sb_applications',
  'sb_jobs',
  'sb_saved_jobs',
  'sb_learning_progress',
];

function clearLegacyStorage() {
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function isMissingTableError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return (
    error.code === 'PGRST205' ||
    error.code === '42P01' ||
    Boolean(error.message?.includes('schema cache'))
  );
}

interface AppContextType {
  currentUser: UserProfile;
  allProfiles: UserProfile[];
  setCurrentUser: (user: UserProfile) => void;
  switchUserRole: (role: 'candidate' | 'employer') => void;
  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
  supabaseConfigured: boolean;
  supabaseTablesReady: boolean;
  authUserId: string | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  signOut: () => Promise<void>;
  refreshFromSupabase: () => Promise<void>;

  // Skills
  candidateSkills: CandidateSkill[];
  allCandidateSkills: CandidateSkill[];
  addCandidateSkill: (skill: Omit<CandidateSkill, 'id'>) => void;
  removeCandidateSkill: (id: string) => void;

  // Portfolio
  portfolioAnalyses: PortfolioAnalysis[];
  addPortfolioAnalysis: (analysis: PortfolioAnalysis) => void;

  // Jobs
  jobs: Job[];
  addJob: (job: Omit<Job, 'id' | 'created_at'>) => void;
  toggleJobActive: (jobId: string) => void;
  savedJobIds: string[];
  toggleSaveJob: (jobId: string) => void;

  // Applications
  applications: JobApplication[];
  submitApplication: (
    jobId: string,
    notes?: string,
    matchInfo?: { score: number; breakdown?: MatchBreakdown }
  ) => void;
  updateApplicationStatus: (applicationId: string, newStatus: ApplicationStage) => boolean;

  // Learning Progress
  learningResources: LearningResource[];
  learningProgress: Record<string, 'not_started' | 'in_progress' | 'completed'>;
  updateLearningStatus: (resourceId: string, status: 'not_started' | 'in_progress' | 'completed') => void;

  // Profile update
  updateCurrentUser: (updated: Partial<UserProfile>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const supabaseConfigured = isSupabaseConfigured();
  const forceDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

  const [isDemoMode, setIsDemoMode] = useState<boolean>(forceDemoMode);
  const [supabaseTablesReady, setSupabaseTablesReady] = useState<boolean>(false);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(!forceDemoMode && supabaseConfigured);

  const [allProfiles, setAllProfiles] = useState<UserProfile[]>(forceDemoMode ? DEMO_PROFILES : []);
  const [currentUser, setCurrentUserState] = useState<UserProfile>(
    forceDemoMode ? DEMO_PROFILES[0] : GUEST_USER
  );
  const [candidateSkills, setCandidateSkills] = useState<CandidateSkill[]>(
    forceDemoMode ? DEMO_CANDIDATE_SKILLS : []
  );
  const [allCandidateSkills, setAllCandidateSkills] = useState<CandidateSkill[]>(
    forceDemoMode ? DEMO_CANDIDATE_SKILLS : []
  );
  const [portfolioAnalyses, setPortfolioAnalyses] = useState<PortfolioAnalysis[]>(
    forceDemoMode ? [DEMO_PORTFOLIO_ANALYSIS] : []
  );
  const [jobs, setJobs] = useState<Job[]>(forceDemoMode ? DEMO_JOBS : []);
  const [savedJobIds, setSavedJobIds] = useState<string[]>(
    forceDemoMode ? ['10000000-0000-0000-0000-000000000001'] : []
  );
  const [applications, setApplications] = useState<JobApplication[]>(
    forceDemoMode ? DEMO_APPLICATIONS : []
  );
  const [learningResources, setLearningResources] = useState<LearningResource[]>(
    forceDemoMode ? DEMO_LEARNING_RESOURCES : []
  );
  const [learningProgress, setLearningProgress] = useState<
    Record<string, 'not_started' | 'in_progress' | 'completed'>
  >(
    forceDemoMode
      ? {
          '30000000-0000-0000-0000-000000000002': 'completed',
          '30000000-0000-0000-0000-000000000001': 'in_progress',
        }
      : {}
  );

  const resetPrivateUserState = useCallback(() => {
    setAuthUserId(null);
    setCurrentUserState(GUEST_USER);
    setCandidateSkills([]);
    setAllCandidateSkills([]);
    setPortfolioAnalyses([]);
    setApplications([]);
    setSavedJobIds([]);
    setLearningProgress({});
    setAllProfiles([]);
  }, []);

  const refreshFromSupabase = useCallback(async () => {
    if (!supabaseConfigured || forceDemoMode) {
      setIsAuthLoading(false);
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setIsAuthLoading(false);
      return;
    }

    try {
      const {
        data: { user: sessionUser },
      } = await supabase.auth.getUser();

      const [jobsRes, resourcesRes] = await Promise.all([
        supabase
          .from('jobs')
          .select('*, job_skills(*)')
          .eq('is_demo', false)
          .order('created_at', { ascending: false }),
        supabase.from('learning_resources').select('*'),
      ]);

      if (isMissingTableError(jobsRes.error)) {
        setSupabaseTablesReady(false);
        setIsAuthLoading(false);
        return;
      }

      setSupabaseTablesReady(true);
      setIsDemoMode(false);

      if (jobsRes.data) {
        const mappedJobs: Job[] = jobsRes.data.map((row: any) => ({
          id: row.id,
          employer_id: row.employer_id || undefined,
          title: row.title,
          company_name: row.company_name,
          company_logo: row.company_logo || undefined,
          description: row.description,
          location: row.location,
          remote_policy: row.remote_policy,
          employment_type: row.employment_type,
          min_experience_years: row.min_experience_years ?? 0,
          salary_range: row.salary_range || undefined,
          eligibility_requirements: Array.isArray(row.eligibility_requirements)
            ? row.eligibility_requirements
            : [],
          skills: Array.isArray(row.job_skills) ? row.job_skills : [],
          is_active: row.is_active ?? true,
          is_demo: row.is_demo ?? false,
          source_url: row.source_url || undefined,
          created_at: row.created_at,
          updated_at: row.updated_at,
        }));
        setJobs(mappedJobs);
      }

      if (resourcesRes.data) {
        setLearningResources(resourcesRes.data as LearningResource[]);
      }

      if (!sessionUser) {
        resetPrivateUserState();
        setIsAuthLoading(false);
        return;
      }

      setAuthUserId(sessionUser.id);

      // Ensure authenticated user has a profile row matching their auth metadata
      let { data: ownProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sessionUser.id)
        .maybeSingle();

      if (!ownProfile) {
        const meta = sessionUser.user_metadata || {};
        const fallbackRole = meta.role === 'employer' ? 'employer' : 'candidate';
        const fallbackName =
          meta.full_name || sessionUser.email?.split('@')[0] || 'SkillBridge User';
        const insertPayload = {
          id: sessionUser.id,
          role: fallbackRole,
          full_name: fallbackName,
          headline: fallbackRole === 'employer' ? 'Technical Recruiter' : 'Software Engineer',
          target_roles: fallbackRole === 'candidate' ? ['AI Engineer'] : [],
          experience_years: 0,
        };
        const { data: createdProfile } = await supabase
          .from('profiles')
          .upsert(insertPayload)
          .select('*')
          .maybeSingle();
        ownProfile = createdProfile || { ...insertPayload, created_at: new Date().toISOString() };
      }

      const activeProfile = ownProfile as UserProfile;
      setCurrentUserState(activeProfile);

      const [skillsRes, analysesRes, appsRes, savedRes, progressRes] = await Promise.all([
        supabase.from('candidate_skills').select('*').eq('profile_id', sessionUser.id),
        supabase
          .from('portfolio_analyses')
          .select('*, portfolio_evidence(*)')
          .eq('profile_id', sessionUser.id)
          .order('created_at', { ascending: false }),
        supabase.from('applications').select('*').order('created_at', { ascending: false }),
        supabase.from('saved_jobs').select('job_id').eq('candidate_id', sessionUser.id),
        supabase.from('learning_progress').select('*').eq('candidate_id', sessionUser.id),
      ]);

      const ownSkills = (skillsRes.data || []).map((s: any) => ({
        ...s,
        confidence: Number(s.confidence ?? 0.5),
      }));
      setCandidateSkills(ownSkills);

      if (analysesRes.data) {
        setPortfolioAnalyses(
          analysesRes.data.map((a: any) => ({
            id: a.id,
            profile_id: a.profile_id,
            repo_url: a.repo_url,
            repo_name: a.repo_name,
            stars: a.stars ?? 0,
            language: a.language || undefined,
            summary: a.summary || '',
            evidence: Array.isArray(a.portfolio_evidence) ? a.portfolio_evidence : [],
            created_at: a.created_at,
          }))
        );
      } else {
        setPortfolioAnalyses([]);
      }

      const scopedApps = (appsRes.data || []).map((app: any) => ({
        ...app,
        match_score: Number(app.match_score ?? 0),
      })) as JobApplication[];
      setApplications(scopedApps);

      if (activeProfile.role === 'employer' && scopedApps.length > 0) {
        const applicantIds = Array.from(new Set(scopedApps.map((a) => a.candidate_id)));
        const [appProfilesRes, appSkillsRes] = await Promise.all([
          supabase.from('profiles').select('*').in('id', applicantIds),
          supabase.from('candidate_skills').select('*').in('profile_id', applicantIds),
        ]);
        setAllProfiles([
          activeProfile,
          ...((appProfilesRes.data || []).filter((p: any) => p.id !== activeProfile.id) as UserProfile[]),
        ]);
        setAllCandidateSkills(
          (appSkillsRes.data || []).map((s: any) => ({
            ...s,
            confidence: Number(s.confidence ?? 0.5),
          }))
        );
      } else {
        setAllProfiles([activeProfile]);
        setAllCandidateSkills(ownSkills);
      }

      setSavedJobIds(savedRes.data ? savedRes.data.map((r: any) => r.job_id) : []);

      if (progressRes.data) {
        const map: Record<string, 'not_started' | 'in_progress' | 'completed'> = {};
        for (const item of progressRes.data) {
          map[item.resource_id] = item.status;
        }
        setLearningProgress(map);
      } else {
        setLearningProgress({});
      }
    } catch {
      // Keep safe empty/guest state if network fails
    } finally {
      setIsAuthLoading(false);
    }
  }, [supabaseConfigured, forceDemoMode, resetPrivateUserState]);

  useEffect(() => {
    // Remove any stale demo localStorage data when not running in explicit demo mode
    if (!forceDemoMode) {
      clearLegacyStorage();
    }

    refreshFromSupabase();

    if (supabaseConfigured && !forceDemoMode) {
      const supabase = createClient();
      if (supabase) {
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange(() => {
          refreshFromSupabase();
        });
        return () => subscription.unsubscribe();
      }
    }
  }, [supabaseConfigured, forceDemoMode, refreshFromSupabase]);

  const signOut = async () => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    clearLegacyStorage();
    if (forceDemoMode) {
      setCurrentUserState(DEMO_PROFILES[0]);
      setIsDemoMode(true);
    } else {
      resetPrivateUserState();
      setIsDemoMode(false);
    }
  };

  const setCurrentUser = (user: UserProfile) => {
    setCurrentUserState(user);
  };

  const switchUserRole = (role: 'candidate' | 'employer') => {
    if (!forceDemoMode) return;
    if (role === 'employer') {
      const employer = allProfiles.find((p) => p.role === 'employer') || DEMO_PROFILES[3];
      setCurrentUser(employer);
    } else {
      const candidate = allProfiles.find((p) => p.role === 'candidate') || DEMO_PROFILES[0];
      setCurrentUser(candidate);
    }
  };

  const updateCurrentUser = (updated: Partial<UserProfile>) => {
    if (!forceDemoMode && !authUserId) return;
    const updatedUser = { ...currentUser, ...updated, updated_at: new Date().toISOString() };
    setCurrentUser(updatedUser);
    setAllProfiles((prev) => prev.map((p) => (p.id === updatedUser.id ? updatedUser : p)));

    if (supabaseConfigured && supabaseTablesReady && authUserId === updatedUser.id) {
      const supabase = createClient();
      supabase
        ?.from('profiles')
        .update({
          full_name: updatedUser.full_name,
          headline: updatedUser.headline,
          bio: updatedUser.bio,
          location: updatedUser.location,
          github_url: updatedUser.github_url,
          portfolio_url: updatedUser.portfolio_url,
          target_roles: updatedUser.target_roles,
          experience_years: updatedUser.experience_years,
          updated_at: updatedUser.updated_at,
        })
        .eq('id', authUserId)
        .then(() => {});
    }
  };

  const addCandidateSkill = (skill: Omit<CandidateSkill, 'id'>) => {
    if (!forceDemoMode && !authUserId) return;
    const newId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sk-${Date.now()}`;
    const newSkill: CandidateSkill = {
      ...skill,
      profile_id: authUserId || skill.profile_id,
      id: newId,
    };
    const updated = [...candidateSkills, newSkill];
    setCandidateSkills(updated);
    setAllCandidateSkills((prev) => [...prev, newSkill]);

    if (supabaseConfigured && supabaseTablesReady && authUserId) {
      const supabase = createClient();
      supabase
        ?.from('candidate_skills')
        .upsert(
          {
            id: UUID_REGEX.test(newId) ? newId : undefined,
            profile_id: authUserId,
            skill_name: skill.skill_name,
            category: skill.category,
            verification_level: skill.verification_level,
            confidence: skill.confidence,
            verified_at: skill.verified_at || null,
          },
          { onConflict: 'profile_id,skill_name' }
        )
        .then(() => {});
    }
  };

  const removeCandidateSkill = (id: string) => {
    if (!forceDemoMode && !authUserId) return;
    const updated = candidateSkills.filter((s) => s.id !== id);
    setCandidateSkills(updated);
    setAllCandidateSkills((prev) => prev.filter((s) => s.id !== id));

    if (supabaseConfigured && supabaseTablesReady && authUserId && UUID_REGEX.test(id)) {
      const supabase = createClient();
      supabase
        ?.from('candidate_skills')
        .delete()
        .eq('id', id)
        .eq('profile_id', authUserId)
        .then(() => {});
    }
  };

  const addPortfolioAnalysis = (analysis: PortfolioAnalysis) => {
    if (!forceDemoMode && !authUserId) return;
    setPortfolioAnalyses((prev) => [analysis, ...prev]);

    const existingSkillNames = new Set(candidateSkills.map((s) => s.skill_name.toLowerCase()));
    const newSkillsToAdd: CandidateSkill[] = [];

    for (const ev of analysis.evidence) {
      if (!existingSkillNames.has(ev.skill_name.toLowerCase())) {
        existingSkillNames.add(ev.skill_name.toLowerCase());
        const newId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `sk-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`;
        newSkillsToAdd.push({
          id: newId,
          profile_id: authUserId || currentUser.id,
          skill_name: ev.skill_name,
          category: (['frontend', 'backend', 'ai_ml', 'devops', 'database', 'general'].includes(ev.category)
            ? ev.category
            : 'general') as CandidateSkill['category'],
          verification_level: ev.verification_level,
          confidence: ev.confidence,
          verified_at: new Date().toISOString(),
          evidence_count: 1,
        });
      }
    }

    if (newSkillsToAdd.length > 0) {
      const merged = [...candidateSkills, ...newSkillsToAdd];
      setCandidateSkills(merged);
      setAllCandidateSkills((prev) => [...prev, ...newSkillsToAdd]);
    }

    if (supabaseConfigured && supabaseTablesReady && authUserId) {
      const supabase = createClient();
      if (supabase) {
        if (newSkillsToAdd.length > 0) {
          supabase
            .from('candidate_skills')
            .upsert(
              newSkillsToAdd.map((s) => ({
                profile_id: authUserId,
                skill_name: s.skill_name,
                category: s.category,
                verification_level: s.verification_level,
                confidence: s.confidence,
                verified_at: s.verified_at,
              })),
              { onConflict: 'profile_id,skill_name' }
            )
            .then(() => {});
        }

        supabase
          .from('portfolio_analyses')
          .insert({
            profile_id: authUserId,
            repo_url: analysis.repo_url,
            repo_name: analysis.repo_name,
            stars: analysis.stars ?? 0,
            language: analysis.language || null,
            summary: analysis.summary || '',
          })
          .select('id')
          .single()
          .then(({ data }) => {
            if (data?.id && analysis.evidence.length > 0) {
              supabase
                .from('portfolio_evidence')
                .insert(
                  analysis.evidence.map((ev) => ({
                    analysis_id: data.id,
                    skill_name: ev.skill_name,
                    evidence_quote: ev.evidence_quote,
                    file_path: ev.file_path || null,
                    category: ev.category || 'general',
                    confidence: ev.confidence ?? 0.75,
                    verification_level: ev.verification_level || 'Portfolio-Supported',
                  }))
                )
                .then(() => {});
            }
          });
      }
    }
  };

  const addJob = (newJobData: Omit<Job, 'id' | 'created_at'>) => {
    if (!forceDemoMode && (!authUserId || currentUser.role !== 'employer')) return;
    const newId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `job-${Date.now()}`;
    const createdJob: Job = {
      ...newJobData,
      employer_id: authUserId || newJobData.employer_id,
      id: newId,
      created_at: new Date().toISOString(),
    };
    setJobs((prev) => [createdJob, ...prev]);

    if (supabaseConfigured && supabaseTablesReady && authUserId) {
      const supabase = createClient();
      if (supabase) {
        supabase
          .from('jobs')
          .insert({
            id: UUID_REGEX.test(newId) ? newId : undefined,
            employer_id: authUserId,
            title: createdJob.title,
            company_name: createdJob.company_name,
            description: createdJob.description,
            location: createdJob.location,
            remote_policy: createdJob.remote_policy,
            employment_type: createdJob.employment_type,
            min_experience_years: createdJob.min_experience_years,
            salary_range: createdJob.salary_range,
            eligibility_requirements: createdJob.eligibility_requirements,
            is_active: createdJob.is_active,
            is_demo: false,
          })
          .select('id')
          .single()
          .then(({ data }) => {
            if (data?.id && createdJob.skills.length > 0) {
              supabase
                .from('job_skills')
                .insert(
                  createdJob.skills.map((s) => ({
                    job_id: data.id,
                    skill_name: s.skill_name,
                    is_required: s.is_required,
                    weight: s.weight,
                  }))
                )
                .then(() => {});
            }
          });
      }
    }
  };

  const toggleJobActive = (jobId: string) => {
    if (!forceDemoMode && (!authUserId || currentUser.role !== 'employer')) return;
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    if (!forceDemoMode && target.employer_id !== authUserId) return;

    const nextActive = !target.is_active;
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, is_active: nextActive } : j)));

    if (supabaseConfigured && supabaseTablesReady && authUserId && UUID_REGEX.test(jobId)) {
      const supabase = createClient();
      supabase
        ?.from('jobs')
        .update({ is_active: nextActive, updated_at: new Date().toISOString() })
        .eq('id', jobId)
        .eq('employer_id', authUserId)
        .then(() => {});
    }
  };

  const toggleSaveJob = (jobId: string) => {
    if (!forceDemoMode && !authUserId) return;
    const currentlySaved = savedJobIds.includes(jobId);
    const updated = currentlySaved
      ? savedJobIds.filter((id) => id !== jobId)
      : [...savedJobIds, jobId];
    setSavedJobIds(updated);

    if (supabaseConfigured && supabaseTablesReady && authUserId && UUID_REGEX.test(jobId)) {
      const supabase = createClient();
      if (currentlySaved) {
        supabase?.from('saved_jobs').delete().eq('job_id', jobId).eq('candidate_id', authUserId).then(() => {});
      } else {
        supabase?.from('saved_jobs').upsert({ job_id: jobId, candidate_id: authUserId }).then(() => {});
      }
    }
  };

  const submitApplication = (
    jobId: string,
    notes?: string,
    matchInfo?: { score: number; breakdown?: MatchBreakdown }
  ) => {
    if (!forceDemoMode && !authUserId) return;
    const existing = applications.find(
      (a) => a.job_id === jobId && a.candidate_id === currentUser.id
    );
    if (existing) return;

    const targetJob = jobs.find((j) => j.id === jobId);
    const computedMatch =
      matchInfo ||
      (targetJob
        ? calculateJobMatch(targetJob, candidateSkills, currentUser.experience_years)
        : { score: 0, breakdown: undefined });

    const newId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `app-${Date.now()}`;

    const newApp: JobApplication = {
      id: newId,
      job_id: jobId,
      candidate_id: currentUser.id,
      status: 'Applied',
      match_score: computedMatch.score,
      match_breakdown: computedMatch.breakdown,
      notes: notes || 'Application submitted via SkillBridge AI.',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      job: targetJob,
      candidate: currentUser,
    };

    setApplications((prev) => [newApp, ...prev]);

    if (supabaseConfigured && supabaseTablesReady && authUserId && UUID_REGEX.test(jobId)) {
      const supabase = createClient();
      supabase
        ?.from('applications')
        .insert({
          id: UUID_REGEX.test(newId) ? newId : undefined,
          job_id: jobId,
          candidate_id: authUserId,
          status: 'Applied',
          match_score: computedMatch.score,
          match_breakdown: computedMatch.breakdown || {},
          notes: newApp.notes,
        })
        .then(() => {});
    }
  };

  const updateApplicationStatus = (applicationId: string, newStatus: ApplicationStage): boolean => {
    if (!forceDemoMode && !authUserId) return false;
    const appIndex = applications.findIndex((a) => a.id === applicationId);
    if (appIndex === -1) return false;

    const currentApp = applications[appIndex];
    if (currentUser.role === 'candidate') {
      if (newStatus !== 'Withdrawn' && !(currentApp.status === 'Matched' && newStatus === 'Applied')) {
        return false;
      }
    }

    const updated = [...applications];
    updated[appIndex] = {
      ...currentApp,
      status: newStatus,
      updated_at: new Date().toISOString(),
    };

    setApplications(updated);

    if (supabaseConfigured && supabaseTablesReady && authUserId && UUID_REGEX.test(applicationId)) {
      const supabase = createClient();
      supabase
        ?.from('applications')
        .update({ status: newStatus, updated_at: updated[appIndex].updated_at })
        .eq('id', applicationId)
        .then(() => {});
    }
    return true;
  };

  const updateLearningStatus = (
    resourceId: string,
    status: 'not_started' | 'in_progress' | 'completed'
  ) => {
    if (!forceDemoMode && !authUserId) return;
    setLearningProgress((prev) => ({ ...prev, [resourceId]: status }));

    if (supabaseConfigured && supabaseTablesReady && authUserId && UUID_REGEX.test(resourceId)) {
      const supabase = createClient();
      supabase
        ?.from('learning_progress')
        .upsert(
          {
            candidate_id: authUserId,
            resource_id: resourceId,
            status,
            completed_at: status === 'completed' ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'candidate_id,resource_id' }
        )
        .then(() => {});
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        allProfiles,
        setCurrentUser,
        switchUserRole,
        isDemoMode,
        setIsDemoMode,
        supabaseConfigured,
        supabaseTablesReady,
        authUserId,
        isAuthenticated: Boolean(authUserId),
        isAuthLoading,
        signOut,
        refreshFromSupabase,
        candidateSkills,
        allCandidateSkills,
        addCandidateSkill,
        removeCandidateSkill,
        portfolioAnalyses,
        addPortfolioAnalysis,
        jobs,
        addJob,
        toggleJobActive,
        savedJobIds,
        toggleSaveJob,
        applications,
        submitApplication,
        updateApplicationStatus,
        learningResources,
        learningProgress,
        updateLearningStatus,
        updateCurrentUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
