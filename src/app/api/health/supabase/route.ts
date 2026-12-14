import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !supabaseUrl ||
    !supabaseKey ||
    supabaseUrl.includes('your-project') ||
    supabaseKey.includes('your-anon-key')
  ) {
    return NextResponse.json({
      configured: false,
      connected: false,
      tablesReady: false,
      message: 'Supabase environment variables are not configured.',
    });
  }

  const supabase = createClient();
  if (!supabase) {
    return NextResponse.json({
      configured: false,
      connected: false,
      tablesReady: false,
      message: 'Failed to initialize Supabase server client.',
    });
  }

  const targetTables = ['profiles', 'jobs', 'candidate_skills', 'applications', 'document_chunks'] as const;
  const tableStatus: Record<string, { exists: boolean; error?: string }> = {};

  let networkReachable = true;

  await Promise.all(
    targetTables.map(async (table) => {
      try {
        const { error } = await supabase.from(table).select('id').limit(1);
        if (!error) {
          tableStatus[table] = { exists: true };
        } else if (
          error.message?.includes('schema cache') ||
          error.code === 'PGRST205' ||
          error.code === '42P01'
        ) {
          tableStatus[table] = { exists: false, error: 'Table not created yet (run migration SQL)' };
        } else {
          tableStatus[table] = { exists: true, error: error.message };
        }
      } catch (err: unknown) {
        networkReachable = false;
        tableStatus[table] = {
          exists: false,
          error: err instanceof Error ? err.message : 'Connection failed',
        };
      }
    })
  );

  const tablesReady = Object.values(tableStatus).every((t) => t.exists);

  return NextResponse.json({
    configured: true,
    connected: networkReachable,
    tablesReady,
    projectHost: new URL(supabaseUrl).hostname,
    tables: tableStatus,
  });
}
