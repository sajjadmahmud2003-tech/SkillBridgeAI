import { NextRequest, NextResponse } from 'next/server';
import { calculateJobMatch } from '@/lib/matching';
import { DEMO_JOBS } from '@/lib/demo-data';
import { createClient } from '@/lib/supabase/server';
import { Job } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { jobId, job: customJob, candidateSkills, experienceYears = 0 } = body;

    let targetJob: Job | undefined = customJob;

    if (!targetJob && jobId) {
      const supabase = createClient();
      if (supabase) {
        const { data } = await supabase
          .from('jobs')
          .select('*, job_skills(*)')
          .eq('id', jobId)
          .maybeSingle();

        if (data) {
          targetJob = {
            ...data,
            skills: Array.isArray(data.job_skills) ? data.job_skills : [],
            eligibility_requirements: Array.isArray(data.eligibility_requirements)
              ? data.eligibility_requirements
              : [],
          } as Job;
        }
      }

      if (!targetJob) {
        targetJob = DEMO_JOBS.find((j) => j.id === jobId);
      }
    }

    if (!targetJob) {
      return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    }

    if (!Array.isArray(candidateSkills)) {
      return NextResponse.json({ error: 'candidateSkills must be an array.' }, { status: 400 });
    }

    const matchResult = calculateJobMatch(targetJob, candidateSkills, Number(experienceYears) || 0);
    return NextResponse.json(matchResult);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'An error occurred while calculating job match.' },
      { status: 500 }
    );
  }
}
