import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { DEMO_JOBS, DEMO_APPLICATIONS, DEMO_CANDIDATE_SKILLS } from '@/lib/demo-data';

export async function GET() {
  try {
    let jobsData: Array<{ skills?: Array<{ skill_name: string; is_required: boolean }> }> = DEMO_JOBS;
    let applicationsData: Array<{ status: string; match_score: number }> = DEMO_APPLICATIONS;
    let skillsData: Array<{ skill_name: string }> = DEMO_CANDIDATE_SKILLS;
    let dataSource: 'supabase' | 'workspace' = 'workspace';

    const supabase = createClient();
    if (supabase) {
      const [jobsRes, appsRes, skillsRes] = await Promise.all([
        supabase.from('jobs').select('id, job_skills(skill_name, is_required)'),
        supabase.from('applications').select('status, match_score'),
        supabase.from('candidate_skills').select('skill_name'),
      ]);

      if (!jobsRes.error && !appsRes.error && !skillsRes.error) {
        if ((jobsRes.data?.length || 0) > 0 || (appsRes.data?.length || 0) > 0) {
          jobsData = (jobsRes.data || []).map((j: any) => ({
            skills: Array.isArray(j.job_skills) ? j.job_skills : [],
          }));
          applicationsData = (appsRes.data || []).map((a: any) => ({
            status: a.status,
            match_score: Number(a.match_score ?? 0),
          }));
          skillsData = skillsRes.data || [];
          dataSource = 'supabase';
        }
      }
    }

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
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Error generating analytics.' },
      { status: 500 }
    );
  }
}
