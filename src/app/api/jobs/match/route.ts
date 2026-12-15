import { NextRequest, NextResponse } from 'next/server';
import { calculateJobMatch } from '@/lib/matching';
import { DEMO_JOBS } from '@/lib/demo-data';
import { createClient } from '@/lib/supabase/server';
import { Job } from '@/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const { jobId, job: customJob, candidateSkills, experienceYears = 0 } = body;
    const forceDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

    let targetJob: Job | undefined = customJob;

    if (!targetJob && jobId) {
      if (typeof jobId !== 'string' || !UUID_REGEX.test(jobId)) {
        return NextResponse.json({ error: 'Invalid jobId format.' }, { status: 400 });
      }

      const supabase = createClient();
      if (supabase) {
        const { data } = await supabase
          .from('jobs')
          .select('*, job_skills(*)')
          .eq('id', jobId)
          .eq('is_demo', false)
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

      if (!targetJob && forceDemoMode) {
        targetJob = DEMO_JOBS.find((j) => j.id === jobId);
      }
    }

    if (!targetJob || typeof targetJob.title !== 'string' || !Array.isArray(targetJob.skills)) {
      return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
    }

    if (!Array.isArray(candidateSkills)) {
      return NextResponse.json({ error: 'candidateSkills must be an array.' }, { status: 400 });
    }

    const parsedExp = Number(experienceYears);
    const safeExp = Number.isFinite(parsedExp) ? Math.min(80, Math.max(0, parsedExp)) : 0;

    const matchResult = calculateJobMatch(targetJob, candidateSkills, safeExp);
    return NextResponse.json(matchResult);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'An error occurred while calculating job match.' },
      { status: 500 }
    );
  }
}
