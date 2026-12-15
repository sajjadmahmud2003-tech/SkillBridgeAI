import { NextRequest, NextResponse } from 'next/server';
import { fetchONetOccupation } from '@/lib/integrations/onet';

const SOC_REGEX = /^\d{2}-\d{4}\.\d{2}$/;

export async function GET(req: NextRequest) {
  const soc = req.nextUrl.searchParams.get('soc') || '15-1252.00';

  if (!SOC_REGEX.test(soc)) {
    return NextResponse.json(
      { error: 'Invalid O*NET SOC code format (expected e.g. 15-1252.00).' },
      { status: 400 }
    );
  }

  const result = await fetchONetOccupation(soc);
  return NextResponse.json(result, { status: result.configured && result.error ? 502 : 200 });
}
