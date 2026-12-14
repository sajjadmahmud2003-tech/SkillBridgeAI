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

  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [supabaseTablesReady, setSupabaseTablesReady] = useState<boolean>(false);
  const [authUserId, setAuthUserId] = useState<string | null>(null);

  const [allProfiles, setAllProfiles] = useState<UserProfile[]>(DEMO_PROFILES);
  const [currentUser, setCurrentUserState] = useState<UserProfile>(DEMO_PROFILES[0]);
  const [candidateSkills, setCandidateSkills] = useState<CandidateSkill[]>(DEMO_CANDIDATE_SKILLS);
  const [allCandidateSkills, setAllCandidateSkills] = useState<CandidateSkill[]>(DEMO_CANDIDATE_SKILLS);
  const [portfolioAnalyses, setPortfolioAnalyses] = useState<PortfolioAnalysis[]>([DEMO_PORTFOLIO_ANALYSIS]);
  const [jobs, setJobs] = useState<Job[]>(DEMO_JOBS);
  const [savedJobIds, setSavedJobIds] = useState<string[]>(['10000000-0000-0000-0000-000000000001']);
  const [applications, setApplications] = useState<JobApplication[]>(DEMO_APPLICATIONS);
  const [learningResources, setLearningResources] = useState<LearningResource[]>(DEMO_LEARNING_RESOURCES);
  const [learningProgress, setLearningProgress] = useState<Record<string, 'not_started' | 'in_progress' | 'completed'>>({
    '30000000-0000-0000-0000-000000000002': 'completed',
    '30000000-0000-0000-0000-000000000001': 'in_progress',
  });

  const refreshFromSupabase = useCallback(async () => {
    if (!supabaseConfigured || forceDemoMode) return;
    const supabase = createClient();
    if (!supabase) return;

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const sessionUser = sessionData?.session?.user ?? null;
      setAuthUserId(sessionUser?.id ?? null);

      const [jobsRes, profilesRes, resourcesRes, allSkillsRes] = await Promise.all([
        supabase.from('jobs').select('*, job_skills(*)').order('created_at', { ascending: false }),
        supabase.from('profiles').select('*'),
        supabase.from('learning_resources').select('*'),
        supabase.from('candidate_skills').select('*'),
      ]);

      if (isMissingTableError(jobsRes.error) || isMissingTableError(profilesRes.error)) {
        setSupabaseTablesReady(false);
        setIsDemoMode(true);
        return;
      }

      setSupabaseTablesReady(true);

      if (jobsRes.data && jobsRes.data.length > 0) {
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

      if (resourcesRes.data && resourcesRes.data.length > 0) {
        setLearningResources(resourcesRes.data as LearningResource[]);
      }

      if (profilesRes.data && profilesRes.data.length > 0) {
        setAllProfiles(profilesRes.data as UserProfile[]);
      }

      if (allSkillsRes.data && allSkillsRes.data.length > 0) {
        setAllCandidateSkills(
          allSkillsRes.data.map((s: any) => ({ ...s, confidence: Number(s.confidence ?? 0.5) }))
        );
      }

      if (sessionUser) {
        setIsDemoMode(false);
        const activeProfile = profilesRes.data?.find((p: any) => p.id === sessionUser.id);
        if (activeProfile) {
          setCurrentUserState(activeProfile as UserProfile);
        }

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

        if (skillsRes.data) {
          setCandidateSkills(
            skillsRes.data.map((s: any) => ({ ...s, confidence: Number(s.confidence ?? 0.5) }))
          );
        }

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
        }

        if (appsRes.data) {
          setApplications(
            appsRes.data.map((app: any) => ({
              ...app,
              match_score: Number(app.match_score ?? 0),
            }))
          );
        }

        if (savedRes.data) {
          setSavedJobIds(savedRes.data.map((r: any) => r.job_id));
        }

        if (progressRes.data) {
          const map: Record<string, 'not_started' | 'in_progress' | 'completed'> = {};
          for (const item of progressRes.data) {
            map[item.resource_id] = item.status;
          }
          setLearningProgress(map);
        }
      } else if (jobsRes.data && jobsRes.data.length > 0) {
        setIsDemoMode(false);
      }
    } catch {
      // Preserve offline/local fallback on network error
    }
  }, [supabaseConfigured, forceDemoMode]);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('sb_current_user');
      if (savedUser) setCurrentUserState(JSON.parse(savedUser));

      const savedSkills = localStorage.getItem('sb_skills');
      if (savedSkills) {
        const parsed = JSON.parse(savedSkills);
        setCandidateSkills(parsed);
        setAllCandidateSkills(parsed);
      }

      const savedApps = localStorage.getItem('sb_applications');
      if (savedApps) setApplications(JSON.parse(savedApps));

      const savedJobsData = localStorage.getItem('sb_jobs');
      if (savedJobsData) setJobs(JSON.parse(savedJobsData));

      const savedBookmarks = localStorage.getItem('sb_saved_jobs');
      if (savedBookmarks) setSavedJobIds(JSON.parse(savedBookmarks));

      const savedProgress = localStorage.getItem('sb_learning_progress');
      if (savedProgress) setLearningProgress(JSON.parse(savedProgress));
    } catch {
      // LocalStorage unavailable in SSR or sandbox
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
    setAuthUserId(null);
    setCurrentUserState(DEMO_PROFILES[0]);
    setIsDemoMode(true);
    try {
      localStorage.removeItem('sb_current_user');
    } catch {}
  };

  const setCurrentUser = (user: UserProfile) => {
    setCurrentUserState(user);
    try {
      localStorage.setItem('sb_current_user', JSON.stringify(user));
    } catch {}
  };

  const switchUserRole = (role: 'candidate' | 'employer') => {
    if (role === 'employer') {
      const employer = allProfiles.find((p) => p.role === 'employer') || DEMO_PROFILES[3];
      setCurrentUser(employer);
    } else {
      const candidate = allProfiles.find((p) => p.role === 'candidate') || DEMO_PROFILES[0];
      setCurrentUser(candidate);
    }
  };

  const updateCurrentUser = (updated: Partial<UserProfile>) => {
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
    const newId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sk-${Date.now()}`;
    const newSkill: CandidateSkill = {
      ...skill,
      id: newId,
    };
    const updated = [...candidateSkills, newSkill];
    setCandidateSkills(updated);
    setAllCandidateSkills((prev) => [...prev, newSkill]);
    try {
      localStorage.setItem('sb_skills', JSON.stringify(updated));
    } catch {}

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
    const updated = candidateSkills.filter((s) => s.id !== id);
    setCandidateSkills(updated);
    setAllCandidateSkills((prev) => prev.filter((s) => s.id !== id));
    try {
      localStorage.setItem('sb_skills', JSON.stringify(updated));
    } catch {}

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
          profile_id: currentUser.id,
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
      try {
        localStorage.setItem('sb_skills', JSON.stringify(merged));
      } catch {}

      if (supabaseConfigured && supabaseTablesReady && authUserId) {
        const supabase = createClient();
        if (supabase) {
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
      }
    }
  };

  const addJob = (newJobData: Omit<Job, 'id' | 'created_at'>) => {
    const newId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `job-${Date.now()}`;
    const createdJob: Job = {
      ...newJobData,
      id: newId,
      created_at: new Date().toISOString(),
    };
    const updated = [createdJob, ...jobs];
    setJobs(updated);
    try {
      localStorage.setItem('sb_jobs', JSON.stringify(updated));
    } catch {}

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
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    const nextActive = !target.is_active;
    const updated = jobs.map((j) => (j.id === jobId ? { ...j, is_active: nextActive } : j));
    setJobs(updated);
    try {
      localStorage.setItem('sb_jobs', JSON.stringify(updated));
    } catch {}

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
    const currentlySaved = savedJobIds.includes(jobId);
    const updated = currentlySaved
      ? savedJobIds.filter((id) => id !== jobId)
      : [...savedJobIds, jobId];
    setSavedJobIds(updated);
    try {
      localStorage.setItem('sb_saved_jobs', JSON.stringify(updated));
    } catch {}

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
    const existing = applications.find(
      (a) => a.job_id === jobId && a.candidate_id === currentUser.id
    );
    if (existing) return;

    const targetJob = jobs.find((j) => j.id === jobId);
    const computedMatch =
      matchInfo ||
      (targetJob ? calculateJobMatch(targetJob, candidateSkills, currentUser.experience_years) : { score: 0, breakdown: undefined });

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

    const updated = [newApp, ...applications];
    setApplications(updated);
    try {
      localStorage.setItem('sb_applications', JSON.stringify(updated));
    } catch {}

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
    try {
      localStorage.setItem('sb_applications', JSON.stringify(updated));
    } catch {}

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
    setLearningProgress((prev) => {
      const next = { ...prev, [resourceId]: status };
      try {
        localStorage.setItem('sb_learning_progress', JSON.stringify(next));
      } catch {}
      return next;
    });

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
