export interface ONetSkillRequirement {
  id: string;
  name: string;
  description?: string;
  importance?: number;
}

export interface ONetOccupationResponse {
  configured: boolean;
  source: string;
  socCode: string;
  title?: string;
  description?: string;
  skills: ONetSkillRequirement[];
  knowledge: ONetSkillRequirement[];
  missingCredentials?: string[];
  error?: string;
}

export const DEFAULT_TECH_SOC_CODES = [
  { code: '15-1252.00', label: 'Software Developers' },
  { code: '15-1251.00', label: 'Computer Programmers' },
  { code: '15-2051.00', label: 'Data Scientists' },
  { code: '15-1244.00', label: 'Network & Computer Systems Administrators' },
] as const;

export async function fetchONetOccupation(socCode: string = '15-1252.00'): Promise<ONetOccupationResponse> {
  const username = process.env.ONET_USERNAME;
  const password = process.env.ONET_PASSWORD;

  if (!username || !password) {
    return {
      configured: false,
      source: 'O*NET Web Services',
      socCode,
      skills: [],
      knowledge: [],
      missingCredentials: ['ONET_USERNAME', 'ONET_PASSWORD'],
      error: 'O*NET Web Services credentials (ONET_USERNAME, ONET_PASSWORD) are not configured.',
    };
  }

  const authHeader = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const [summaryRes, skillsRes, knowledgeRes] = await Promise.all([
      fetch(`https://services.onetcenter.org/ws/online/occupations/${socCode}`, {
        headers: { Authorization: authHeader, Accept: 'application/json' },
        signal: controller.signal,
        next: { revalidate: 86400 },
      }),
      fetch(`https://services.onetcenter.org/ws/online/occupations/${socCode}/summary/skills`, {
        headers: { Authorization: authHeader, Accept: 'application/json' },
        signal: controller.signal,
        next: { revalidate: 86400 },
      }),
      fetch(`https://services.onetcenter.org/ws/online/occupations/${socCode}/summary/knowledge`, {
        headers: { Authorization: authHeader, Accept: 'application/json' },
        signal: controller.signal,
        next: { revalidate: 86400 },
      }),
    ]);

    if (!summaryRes.ok) {
      throw new Error(`O*NET API returned HTTP ${summaryRes.status}`);
    }

    const summary = await summaryRes.json();
    const skillsJson = skillsRes.ok ? await skillsRes.json() : { element: [] };
    const knowledgeJson = knowledgeRes.ok ? await knowledgeRes.json() : { element: [] };

    const mapElements = (arr: any[]): ONetSkillRequirement[] =>
      (Array.isArray(arr) ? arr : []).slice(0, 12).map((el: any) => ({
        id: String(el.id || el.name),
        name: String(el.name || ''),
        description: el.description ? String(el.description) : undefined,
        importance: el.score?.value ? Number(el.score.value) : undefined,
      }));

    return {
      configured: true,
      source: 'O*NET Web Services (services.onetcenter.org)',
      socCode,
      title: summary.title,
      description: summary.description,
      skills: mapElements(skillsJson.element),
      knowledge: mapElements(knowledgeJson.element),
    };
  } catch (err: unknown) {
    return {
      configured: true,
      source: 'O*NET Web Services',
      socCode,
      skills: [],
      knowledge: [],
      error: err instanceof Error ? err.message : 'Failed to fetch O*NET occupation data.',
    };
  } finally {
    clearTimeout(timeout);
  }
}
