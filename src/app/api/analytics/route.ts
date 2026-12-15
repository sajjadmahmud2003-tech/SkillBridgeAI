import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { DEMO_JOBS, DEMO_APPLICATIONS, DEMO_CANDIDATE_SKILLS } from '@/lib/demo-data';

export async function GET() {
  try {
    const forceDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

    if (forceDemoMode) {
      return buildAnalyticsResponse('demo', DEMO_JOBS, DEMO_APPLICATIONS, DEMO_CANDIDATE_SKILLS);
    }

    const supabase = createClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable.' }, { status: 503 });
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || (profile.role !== 'employer' && profile.role !== 'admin')) {
      return NextResponse.json({ error: 'Employer access required.' }, { status: 403 });
    }

    const { data: jobsRows, error: jobsError } = await supabase
      .from('jobs')
      .select('id, job_skills(skill_name, is_required)')
      .eq('employer_id', user.id)
      .eq('is_demo', false);

    if (jobsError) {
      return NextResponse.json({ error: jobsError.message }, { status: 500 });
    }

    const jobIds = (jobsRows || []).map((j: { id: string }) => j.id);
    let applicationsData: Array<{ status: string; match_score: number; candidate_id?: string }> = [];
    let skillsData: Array<{ skill_name: string }> = [];

    if (jobIds.length > 0) {
      const { data: appsRows, error: appsError } = await supabase
        .from('applications')
        .select('status, match_score, candidate_id')
        .in('job_id', jobIds);

      if (appsError) {
        return NextResponse.json({ error: appsError.message }, { status: 500 });
      }

      applicationsData = (appsRows || []).map((a: any) => ({
        status: a.status,
        match_score: Number(a.match_score ?? 0),
        candidate_id: a.candidate_id,
      }));

      const candidateIds = Array.from(
        new Set(applicationsData.map((a) => a.candidate_id).filter(Boolean))
      ) as string[];

      if (candidateIds.length > 0) {
        const { data: skillsRows } = await supabase
          .from('candidate_skills')
          .select('skill_name')
          .in('profile_id', candidateIds);
        skillsData = skillsRows || [];
      }
    }

    const jobsData = (jobsRows || []).map((j: any) => ({
      skills: Array.isArray(j.job_skills) ? j.job_skills : [],
    }));

    return buildAnalyticsResponse('supabase', jobsData, applicationsData, skillsData);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error generating analytics.' },
      { status: 500 }
    );
  }
}

function buildAnalyticsResponse(
  dataSource: 'supabase' | 'demo',
  jobsData: Array<{ skills?: Array<{ skill_name: string; is_required: boolean }> }>,
  applicationsData: Array<{ status: string; match_score: number }>,
  skillsData: Array<{ skill_name: string }>
) {
  const stageCounts: Record<string, number> = {
    Matched: 0,
    Applied: 0,
    Assessment: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };

  let scoreSum = 0;
  for (const app of applicationsData) {
    if (stageCounts[app.status] !== undefined) {
      stageCounts[app.status]++;
    }
    scoreSum += Number(app.match_score ?? 0);
  }

  const skillCounts: Record<string, number> = {};
  for (const skill of skillsData) {
    skillCounts[skill.skill_name] = (skillCounts[skill.skill_name] || 0) + 1;
  }

  const demandCounts: Record<string, number> = {};
  for (const job of jobsData) {
    for (const skill of job.skills || []) {
      demandCounts[skill.skill_name] =
        (demandCounts[skill.skill_name] || 0) + (skill.is_required ? 2 : 1);
    }
  }

  const avgScore =
    applicationsData.length > 0
      ? Math.round((scoreSum / applicationsData.length) * 10) / 10
      : 0;

  return NextResponse.json({
    source: dataSource,
    total_jobs: jobsData.length,
    total_applications: applicationsData.length,
    stage_distribution: Object.entries(stageCounts).map(([stage, count]) => ({ stage, count })),
    skill_demand: Object.entries(demandCounts).map(([name, demand]) => ({
      skill: name,
      demand,
      supply: skillCounts[name] || 0,
    })),
    average_match_score: avgScore,
  });
}
