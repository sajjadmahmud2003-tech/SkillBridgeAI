import { NextRequest, NextResponse } from 'next/server';
import { fetchWorldBankMarketData, SUPPORTED_COUNTRIES } from '@/lib/integrations/worldbank';

export async function GET(req: NextRequest) {
  const country = (req.nextUrl.searchParams.get('country') || 'WLD').toUpperCase();

  if (!SUPPORTED_COUNTRIES[country]) {
    return NextResponse.json(
      {
        error: `Unsupported country code. Supported: ${Object.keys(SUPPORTED_COUNTRIES).join(', ')}`,
      },
      { status: 400 }
    );
  }

  const snapshot = await fetchWorldBankMarketData(country);
  return NextResponse.json(snapshot, { status: snapshot.error ? 502 : 200 });
}
