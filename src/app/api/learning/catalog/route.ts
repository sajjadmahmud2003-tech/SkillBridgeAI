import { NextRequest, NextResponse } from 'next/server';
import { fetchMSLearnResources } from '@/lib/integrations/mslearn';

export async function GET(req: NextRequest) {
  const skillsParam = req.nextUrl.searchParams.get('skills') || '';
  const limitParam = Number(req.nextUrl.searchParams.get('limit') || '8');
  const safeLimit = Number.isFinite(limitParam) ? Math.min(20, Math.max(1, limitParam)) : 8;

  const keywords = skillsParam
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);

  const catalog = await fetchMSLearnResources(keywords, safeLimit);
  return NextResponse.json(catalog, { status: catalog.error ? 502 : 200 });
}
