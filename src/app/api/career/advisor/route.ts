import { NextRequest, NextResponse } from 'next/server';
import { generateCareerAdvice } from '@/lib/rag';
import { fetchWorldBankMarketData } from '@/lib/integrations/worldbank';
import { fetchONetOccupation } from '@/lib/integrations/onet';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const { question, targetRole, candidateSkills, experienceYears, geminiApiKey } = body;

    if (!question || typeof question !== 'string' || !question.trim()) {
      return NextResponse.json({ error: 'Question is required.' }, { status: 400 });
    }

    if (question.length > 2000) {
      return NextResponse.json({ error: 'Question exceeds 2000 character limit.' }, { status: 400 });
    }

    const safeRole =
      typeof targetRole === 'string' && targetRole.trim()
        ? targetRole.trim().slice(0, 120)
        : 'AI Engineer';

    const parsedExp = Number(experienceYears);
    const safeExp = Number.isFinite(parsedExp) ? Math.min(80, Math.max(0, parsedExp)) : 0;

    // Fetch live World Bank & O*NET context in parallel (non-blocking if unavailable)
    const [wbSnapshot, onetData] = await Promise.all([
      fetchWorldBankMarketData('WLD').catch(() => null),
      fetchONetOccupation('15-1252.00').catch(() => null),
    ]);

    const advice = await generateCareerAdvice({
      question: question.trim(),
      targetRole: safeRole,
      candidateSkills: Array.isArray(candidateSkills) ? candidateSkills : [],
      candidateExperienceYears: safeExp,
      geminiApiKey: typeof geminiApiKey === 'string' ? geminiApiKey : undefined,
    });

    return NextResponse.json({
      ...advice,
      externalContext: {
        worldBank: wbSnapshot && !wbSnapshot.error
          ? {
              source: wbSnapshot.source,
              lastUpdated: wbSnapshot.lastUpdated,
              indicators: wbSnapshot.indicators.slice(0, 2),
            }
          : null,
        onet: onetData?.configured
          ? {
              source: onetData.source,
              socCode: onetData.socCode,
              title: onetData.title,
              topSkills: onetData.skills.slice(0, 5).map((s) => s.name),
            }
          : {
              configured: false,
              missingCredentials: ['ONET_USERNAME', 'ONET_PASSWORD'],
            },
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'An error occurred during career advice generation.' },
      { status: 500 }
    );
  }
}
