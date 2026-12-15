import { LearningResource } from '@/types';

export interface MSLearnCatalogResponse {
  source: string;
  sourceUrl: string;
  fetchedAt: string;
  resources: LearningResource[];
  error?: string;
}

interface MSLearnPathRaw {
  uid: string;
  title: string;
  summary?: string;
  url: string;
  duration_in_minutes?: number;
  levels?: string[];
  roles?: string[];
  products?: string[];
  subjects?: string[];
}

let cachedPaths: { expiresAt: number; items: MSLearnPathRaw[]; fetchedAt: string } | null = null;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

export async function fetchMSLearnResources(
  skillKeywords: string[] = [],
  limit: number = 8
): Promise<MSLearnCatalogResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    let items: MSLearnPathRaw[];
    let fetchedAt: string;

    if (cachedPaths && cachedPaths.expiresAt > Date.now()) {
      items = cachedPaths.items;
      fetchedAt = cachedPaths.fetchedAt;
    } else {
      const res = await fetch(
        'https://learn.microsoft.com/api/catalog/?type=learningPaths&locale=en-us',
        {
          signal: controller.signal,
          next: { revalidate: 21600 },
        }
      );
      if (!res.ok) {
        throw new Error(`Microsoft Learn Catalog API returned HTTP ${res.status}`);
      }
      const json = await res.json();
      items = Array.isArray(json.learningPaths) ? json.learningPaths : [];
      fetchedAt = new Date().toISOString();
      cachedPaths = { expiresAt: Date.now() + CACHE_TTL_MS, items, fetchedAt };
    }

    const normalizedKeywords = skillKeywords
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    const scored = items
      .map((path) => {
        const haystack = [
          path.title,
          path.summary || '',
          ...(path.products || []),
          ...(path.subjects || []),
          ...(path.roles || []),
        ]
          .join(' ')
          .toLowerCase();

        let score = 0;
        if (normalizedKeywords.length > 0) {
          for (const kw of normalizedKeywords) {
            if (haystack.includes(kw)) score += 2;
          }
        } else {
          // Default to software / AI / cloud engineering tracks when no gaps are passed
          for (const def of ['python', 'ai', 'machine learning', 'typescript', 'cloud', 'devops', 'data']) {
            if (haystack.includes(def)) score += 1;
          }
        }
        return { path, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(1, Math.min(20, limit)));

    const resources: LearningResource[] = scored.map(({ path }) => {
      const level = (path.levels?.[0] || 'intermediate').toLowerCase();
      const difficulty: LearningResource['difficulty'] =
        level === 'beginner' || level === 'advanced' ? level : 'intermediate';

      const topics = Array.from(
        new Set([...(path.subjects || []), ...(path.products || [])].filter(Boolean))
      ).slice(0, 4);

      return {
        id: `mslearn-${path.uid}`,
        title: path.title,
        provider: 'Microsoft Learn',
        url: path.url,
        category: topics[0] || 'engineering',
        difficulty,
        duration_hours: Math.max(1, Math.round((path.duration_in_minutes || 60) / 60)),
        rating: 4.8,
        is_free: true,
        skills_covered: topics,
      };
    });

    return {
      source: 'Microsoft Learn Catalog API',
      sourceUrl: 'https://learn.microsoft.com/api/catalog/',
      fetchedAt,
      resources,
    };
  } catch (err: unknown) {
    return {
      source: 'Microsoft Learn Catalog API',
      sourceUrl: 'https://learn.microsoft.com/api/catalog/',
      fetchedAt: new Date().toISOString(),
      resources: [],
      error: err instanceof Error ? err.message : 'Unable to reach Microsoft Learn Catalog API.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
