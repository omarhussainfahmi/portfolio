export const githubConfig = {
  username: 'omarhussainfahmi',
  profileUrl: 'https://github.com/omarhussainfahmi',
  apiPath: '/api/github',
  cacheMs: 15 * 60 * 1000,
  refreshMs: 15 * 60 * 1000,
  retentionMs: 6 * 60 * 60 * 1000,
  cacheKey: 'omar-github-v2',
};
export interface GitHubRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string;
}
export interface GitHubSnapshot {
  profile: { public_repos: number; followers: number; following: number };
  repos: GitHubRepo[];
  events: { id: string; type: string; repo: { name: string }; created_at: string }[];
  fetchedAt: number;
}
export function isGithubSnapshot(value: unknown): value is GitHubSnapshot {
  if (!value || typeof value !== 'object') return false;
  const data = value as GitHubSnapshot;
  const count = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n >= 0;
  return (
    !!data.profile &&
    [data.profile.public_repos, data.profile.followers, data.profile.following].every(count) &&
    Number.isFinite(data.fetchedAt) &&
    data.fetchedAt > 0 &&
    // A visitor's clock may trail the server slightly.
    data.fetchedAt <= Date.now() + 5 * 60 * 1000 &&
    Array.isArray(data.repos) &&
    data.repos.length <= 100 &&
    data.repos.every(
      (r) =>
        r &&
        count(r.id) &&
        typeof r.name === 'string' &&
        /^[a-z0-9_.-]{1,100}$/i.test(r.name) &&
        r.name !== '.' &&
        r.name !== '..' &&
        r.html_url === `${githubConfig.profileUrl}/${encodeURIComponent(r.name)}` &&
        (r.description === null || typeof r.description === 'string') &&
        (r.language === null || typeof r.language === 'string') &&
        count(r.stargazers_count) &&
        Number.isFinite(Date.parse(r.updated_at)),
    ) &&
    Array.isArray(data.events) &&
    data.events.length <= 5 &&
    data.events.every(
      (e) =>
        e &&
        typeof e.id === 'string' &&
        typeof e.type === 'string' &&
        typeof e.repo?.name === 'string' &&
        Number.isFinite(Date.parse(e.created_at)),
    )
  );
}
export async function fetchGithub(signal: AbortSignal): Promise<GitHubSnapshot> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) abort();
  else signal.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(abort, 10000);
  try {
    const response = await fetch(githubConfig.apiPath, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      credentials: 'omit',
    });
    if (!response.ok) {
      if (response.status === 429 || response.status === 403)
        throw new Error('GitHub’s public API is temporarily rate-limited.');
      if (response.status === 502) throw new Error('GitHub returned an unexpected response.');
      throw new Error('GitHub is temporarily unavailable.');
    }
    const snapshot: unknown = await response.json().catch(() => null);
    if (!isGithubSnapshot(snapshot) || Date.now() - snapshot.fetchedAt >= githubConfig.retentionMs)
      throw new Error('GitHub returned an unexpected response.');
    return snapshot;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}
