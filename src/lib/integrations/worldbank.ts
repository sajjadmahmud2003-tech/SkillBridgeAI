export interface WorldBankIndicatorPoint {
  indicatorId: string;
  label: string;
  unit: string;
  year: string;
  value: number | null;
}

export interface WorldBankMarketSnapshot {
  source: string;
  sourceUrl: string;
  countryCode: string;
  countryName: string;
  lastUpdated: string;
  indicators: WorldBankIndicatorPoint[];
  error?: string;
}

export const SUPPORTED_COUNTRIES: Record<string, string> = {
  WLD: 'World (Global)',
  USA: 'United States',
  GBR: 'United Kingdom',
  DEU: 'Germany',
  CAN: 'Canada',
  IND: 'India',
  SGP: 'Singapore',
  BGD: 'Bangladesh',
};

const TARGET_INDICATORS: Array<{ id: string; label: string; unit: string }> = [
  { id: 'SL.TLF.CACT.ZS', label: 'Labor Force Participation Rate (15+)', unit: '%' },
  { id: 'SL.UEM.TOTL.ZS', label: 'Unemployment Rate (Total Labor Force)', unit: '%' },
  { id: 'SL.EMP.TOTL.SP.ZS', label: 'Employment-to-Population Ratio (15+)', unit: '%' },
  { id: 'IT.NET.USER.ZS', label: 'Internet Adoption (% of Population)', unit: '%' },
];

const cache = new Map<string, { expiresAt: number; data: WorldBankMarketSnapshot }>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function fetchWorldBankMarketData(
  countryCode: string = 'WLD'
): Promise<WorldBankMarketSnapshot> {
  const safeCode = SUPPORTED_COUNTRIES[countryCode.toUpperCase()] ? countryCode.toUpperCase() : 'WLD';
  const cached = cache.get(safeCode);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const settled = await Promise.allSettled(
      TARGET_INDICATORS.map(async (ind) => {
        const url = `https://api.worldbank.org/v2/country/${safeCode}/indicator/${ind.id}?format=json&per_page=5&mrv=5`;
        const res = await fetch(url, {
          signal: controller.signal,
          next: { revalidate: 3600 },
        });
        if (!res.ok) {
          throw new Error(`World Bank API HTTP ${res.status} for ${ind.id}`);
        }
        const json = await res.json();
        const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];
        const latestValid = rows.find((r: any) => r && r.value !== null && r.value !== undefined);
        return {
          indicatorId: ind.id,
          label: ind.label,
          unit: ind.unit,
          year: latestValid?.date ? String(latestValid.date) : 'N/A',
          value:
            latestValid && typeof latestValid.value === 'number'
              ? Math.round(latestValid.value * 10) / 10
              : null,
          lastUpdatedMeta:
            Array.isArray(json) && json[0]?.lastupdated ? String(json[0].lastupdated) : undefined,
        };
      })
    );

    const results = settled
      .filter((r): r is PromiseFulfilledResult<{
        indicatorId: string;
        label: string;
        unit: string;
        year: string;
        value: number | null;
        lastUpdatedMeta: string | undefined;
      }> => r.status === 'fulfilled')
      .map((r) => r.value);

    if (results.length === 0) {
      const firstErr = settled.find((r): r is PromiseRejectedResult => r.status === 'rejected');
      throw firstErr?.reason || new Error('World Bank API returned no indicator rows.');
    }

    const lastUpdated =
      results.find((r) => r.lastUpdatedMeta)?.lastUpdatedMeta || new Date().toISOString().slice(0, 10);

    const snapshot: WorldBankMarketSnapshot = {
      source: 'World Bank Open Data API v2',
      sourceUrl: 'https://api.worldbank.org/v2/',
      countryCode: safeCode,
      countryName: SUPPORTED_COUNTRIES[safeCode],
      lastUpdated,
      indicators: results.map(({ indicatorId, label, unit, year, value }) => ({
        indicatorId,
        label,
        unit,
        year,
        value,
      })),
    };

    cache.set(safeCode, { expiresAt: Date.now() + CACHE_TTL_MS, data: snapshot });
    return snapshot;
  } catch (err: unknown) {
    return {
      source: 'World Bank Open Data API v2',
      sourceUrl: 'https://api.worldbank.org/v2/',
      countryCode: safeCode,
      countryName: SUPPORTED_COUNTRIES[safeCode],
      lastUpdated: 'Unavailable',
      indicators: [],
      error: err instanceof Error ? err.message : 'Unable to reach World Bank Open Data API.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
