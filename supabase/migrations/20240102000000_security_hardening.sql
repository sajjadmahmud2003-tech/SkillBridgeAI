-- ====================================================================
-- SKILLBRIDGE AI — SECURITY HARDENING MIGRATION (RLS POLICIES)
-- Restricts private candidate & employer records to authorized parties
-- ====================================================================

-- 1. Tighten Profiles visibility: owner OR employer reviewing an applicant
DROP POLICY IF EXISTS "Public profiles are readable by authenticated users" ON public.profiles;
CREATE POLICY "Profiles readable by owner or reviewing employers"
ON public.profiles FOR SELECT USING (
    auth.uid() = id OR
    EXISTS (
        SELECT 1 FROM public.applications a
        JOIN public.jobs j ON a.job_id = j.id
        WHERE a.candidate_id = profiles.id AND j.employer_id = auth.uid()
    )
);

-- 2. Tighten Candidate Skills visibility: owner OR employer reviewing an applicant
DROP POLICY IF EXISTS "Public can view verified skills" ON public.candidate_skills;
CREATE POLICY "Candidate skills readable by owner or reviewing employers"
ON public.candidate_skills FOR SELECT USING (
    auth.uid() = profile_id OR
    EXISTS (
        SELECT 1 FROM public.applications a
        JOIN public.jobs j ON a.job_id = j.id
        WHERE a.candidate_id = candidate_skills.profile_id AND j.employer_id = auth.uid()
    )
);

-- 3. Tighten Portfolio Evidence visibility: owner OR employer reviewing an applicant
DROP POLICY IF EXISTS "Portfolio evidence readable by owner and employers" ON public.portfolio_evidence;
CREATE POLICY "Portfolio evidence readable by owner or reviewing employers"
ON public.portfolio_evidence FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.portfolio_analyses pa
        WHERE pa.id = portfolio_evidence.analysis_id
        AND (
            pa.profile_id = auth.uid() OR
            EXISTS (
                SELECT 1 FROM public.applications a
                JOIN public.jobs j ON a.job_id = j.id
                WHERE a.candidate_id = pa.profile_id AND j.employer_id = auth.uid()
            )
        )
    )
);

-- 4. Allow candidates to insert their own portfolio analyses & evidence
CREATE POLICY "Candidates insert own portfolio analyses"
ON public.portfolio_analyses FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Candidates insert own portfolio evidence"
ON public.portfolio_evidence FOR INSERT WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.portfolio_analyses pa
        WHERE pa.id = portfolio_evidence.analysis_id AND pa.profile_id = auth.uid()
    )
);

-- 5. Saved Jobs RLS
CREATE POLICY "Candidates manage own saved jobs"
ON public.saved_jobs FOR ALL USING (auth.uid() = candidate_id);
