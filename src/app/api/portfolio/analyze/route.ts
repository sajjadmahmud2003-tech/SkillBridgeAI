import { NextRequest, NextResponse } from 'next/server';
import { analyzeRepository, validateGitHubUrl } from '@/lib/portfolio';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
    }

    const { url, githubToken, geminiApiKey } = body;

    if (!url || typeof url !== 'string' || url.trim().length > 300) {
      return NextResponse.json(
        { error: 'A valid GitHub repository or profile URL (max 300 chars) is required.' },
        { status: 400 }
      );
    }

    const validation = validateGitHubUrl(url.trim());
    if (!validation.isValid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const safeToken = typeof githubToken === 'string' ? githubToken : undefined;
    const safeGeminiKey = typeof geminiApiKey === 'string' ? geminiApiKey : undefined;

    const analysis = await analyzeRepository(url.trim(), safeToken, safeGeminiKey);
    return NextResponse.json(analysis);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'An error occurred during portfolio analysis.' },
      { status: 500 }
    );
  }
}
