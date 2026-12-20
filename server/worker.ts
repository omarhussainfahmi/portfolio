import { githubConfig, isGithubSnapshot } from '../src/data/github';
import type { GitHubSnapshot } from '../src/data/github';

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;
type Hosting = { ASSETS: { fetch(request: Request): Promise<Response> } };
type Context = { waitUntil(job: Promise<unknown>): void };
type FeedCache = {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
};
const headers = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex',
};
function fail(status: number, error: string) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: {
      ...headers,
      'Cache-Control': 'no-store',
      ...(status === 405 ? { Allow: 'GET' } : {}),
    },
  });
}
class ProviderError extends Error {
  constructor(readonly status: number) {
    super('GitHub public data unavailable');
  }
}

async function readProvider(fetcher: Fetcher) {
  const base = 'https://api.github.com/users/' + githubConfig.username;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6800);
  async function get(path: string) {
    // The client cannot choose the upstream host, user, path, headers or credentials.
    const res = await fetcher(base + path, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'omarhussainfahmi-portfolio',
      },
      // Workerd supports "manual" even on older Pages compatibility dates.
      // Only 2xx responses are parsed, so redirects never leave the approved endpoint.
      signal: controller.signal,
      redirect: 'manual',
    });
    if (res.status === 403 || res.status === 429) throw new ProviderError(429);
    if (!res.ok) throw new ProviderError(503);
    return res.json().catch(() => {
      throw new ProviderError(502);
    });
  }
  try {
    const [user, repositories, activity] = await Promise.all([
      get(''),
      get('/repos?sort=updated&per_page=100&type=owner'),
      get('/events/public?per_page=5'),
    ]);
    if (
      !user ||
      !Array.isArray(repositories) ||
      !Array.isArray(activity) ||
      repositories.some((r) => !r || typeof r.name !== 'string') ||
      activity.some((e) => !e || !e.repo)
    )
      throw new ProviderError(502);
    // Return only the public fields actually displayed by the portfolio.
    const result = {
      profile: {
        public_repos: user.public_repos,
        followers: user.followers,
        following: user.following,
      },
      repos: repositories
        .filter((r) => r.private === false)
        .slice(0, 100)
        .map((r) => ({
          id: r.id,
          name: r.name,
          html_url: githubConfig.profileUrl + '/' + encodeURIComponent(r.name),
          description: typeof r.description === 'string' ? r.description.slice(0, 360) : null,
          language: typeof r.language === 'string' ? r.language : null,
          stargazers_count: r.stargazers_count,
          updated_at: r.updated_at,
        })),
      events: activity
        .filter((e) => e.public === true)
        .slice(0, 5)
        .map((e) => ({
          id: e.id,
          type: e.type,
          repo: { name: e.repo.name },
          created_at: e.created_at,
        })),
      fetchedAt: Date.now(),
    };
    if (!isGithubSnapshot(result)) throw new ProviderError(502);
    return result;
  } finally {
    clearTimeout(timeout);
    controller.abort();
  }
}

const retention = githubConfig.retentionMs;
const backoff = 60 * 1000;
function publicError(status: number) {
  if (status === 429) return fail(status, 'rate_limited');
  if (status === 502) return fail(status, 'invalid_response');
  return fail(503, 'temporarily_unavailable');
}
function reply(snapshot: GitHubSnapshot, age: number) {
  const seconds = Math.ceil((githubConfig.cacheMs - age) / 1000);
  return Response.json(snapshot, {
    headers: {
      ...headers,
      'Cache-Control': seconds > 0 ? 'public, max-age=' + seconds : 'no-store',
    },
  });
}

export async function serveFeed(
  request: Request,
  fetcher: Fetcher = fetch,
  cache?: FeedCache,
  ctx?: Context,
): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname !== githubConfig.apiPath) return fail(404, 'unknown_route');
  if (request.method !== 'GET') return fail(405, 'method_not_allowed');
  // Query variations never multiply the shared cache or change the returned account.
  const key = new Request(new URL(githubConfig.apiPath, url.origin));
  // Store a single public snapshot and keep its real observation time on an outage.
  // This internal wrapper never becomes the browser response.
  function save(snapshot: GitHubSnapshot, retryAt = 0) {
    if (!cache || !ctx) return;
    const seconds = Math.floor((retention - Math.max(0, Date.now() - snapshot.fetchedAt)) / 1000);
    if (seconds > 0)
      ctx.waitUntil(
        cache
          .put(
            key,
            Response.json(
              { snapshot, retryAt },
              {
                headers: { 'Cache-Control': 'public, max-age=' + seconds },
              },
            ),
          )
          .catch(() => undefined),
      );
  }
  let previous: GitHubSnapshot | undefined;
  if (cache) {
    const saved = await cache.match(key).catch(() => undefined);
    const entry = await saved?.json().catch(() => undefined);
    if (
      entry?.retryAt > Date.now() &&
      entry.retryAt <= Date.now() + backoff &&
      [429, 502, 503].includes(entry.failure)
    )
      return publicError(entry.failure);
    if (isGithubSnapshot(entry?.snapshot)) {
      const age = Math.max(0, Date.now() - entry.snapshot.fetchedAt);
      if (age < retention) {
        if (age < githubConfig.cacheMs || entry.retryAt > Date.now())
          return reply(entry.snapshot, age);
        previous = entry.snapshot;
      }
    }
  }
  try {
    const snapshot = await readProvider(fetcher);
    save(snapshot);
    return reply(snapshot, 0);
  } catch (e) {
    if (previous && Date.now() - previous.fetchedAt < retention) {
      save(previous, Date.now() + backoff);
      return reply(previous, Date.now() - previous.fetchedAt);
    }
    const failure = e instanceof ProviderError ? e.status : 503;
    // A cold cache during a provider outage should not trigger three upstream calls per visit.
    if (cache && ctx) {
      const seconds = failure === 429 ? backoff / 1000 : 15;
      ctx.waitUntil(
        cache
          .put(
            key,
            Response.json(
              { failure, retryAt: Date.now() + seconds * 1000 },
              {
                headers: { 'Cache-Control': 'public, max-age=' + seconds },
              },
            ),
          )
          .catch(() => undefined),
      );
    }
    return publicError(failure);
  }
}

export async function eventResponse(req: Request) {
  const url = new URL(req.url);
  const match = url.pathname.match(
    /^\/api\/events\/(cv|mirfaq|next-chapter|stocklumo|asp-net-project)$/,
  );
  if (!match || url.search) return fail(404, 'unknown_event');
  if (req.method !== 'POST')
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'POST' } });
  if (
    req.headers.get('X-Portfolio-Event') !== '1' ||
    (req.headers.has('content-length') && req.headers.get('content-length') !== '0') ||
    (req.headers.has('origin') && req.headers.get('origin') !== url.origin)
  )
    return fail(400, 'invalid_event');
  // Pages can expose an empty stream for a zero-byte POST. Never buffer or log payloads.
  if (req.body) {
    const reader = req.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value.byteLength) continue;
        void reader.cancel().catch(() => {});
        return fail(400, 'invalid_event');
      }
    } catch {
      return fail(400, 'invalid_event');
    } finally {
      reader.releaseLock();
    }
  }
  if (req.headers.get('DNT') !== '1' && req.headers.get('Sec-GPC') !== '1') {
    // One fixed label per action for Cloudflare log aggregation. Never log the request.
    console.info('portfolio.event', match[1]);
  }
  return new Response(null, { status: 204, headers: { ...headers, 'Cache-Control': 'no-store' } });
}
// Pages can omit Content-Length from the asset binding. Use the size of this build's MP4.
declare const __WALKTHROUGH_SIZE__: number;
const videoSize = typeof __WALKTHROUGH_SIZE__ === 'number' ? __WALKTHROUGH_SIZE__ : 0;

// Pages can return the entire MP4 for a media player's two-byte probe.
async function walkthrough(request: Request, env: Hosting) {
  const asset = await env.ASSETS.fetch(request);
  if (asset.status !== 200 || !asset.headers.get('content-type')?.startsWith('video/mp4'))
    return asset;
  const headers = new Headers(asset.headers);
  headers.set('Accept-Ranges', 'bytes');
  const size = Number(headers.get('Content-Length')) || videoSize;
  const range = /^bytes=([0-9]*)-([0-9]*)$/i.exec(request.headers.get('Range') ?? '');
  const validator = request.headers.get('If-Range');
  if (
    !asset.body ||
    !size ||
    !range ||
    (!range[1] && !range[2]) ||
    (validator && validator !== headers.get('etag') && validator !== headers.get('last-modified'))
  )
    return new Response(asset.body, { headers });
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(size - 1, Number(range[2])) : size - 1;
  if (start > end) {
    void asset.body.cancel();
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
  }
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  headers.set('Content-Length', String(end - start + 1));
  headers.set('Cache-Control', 'private, no-store');
  const reader = asset.body.getReader();
  let offset = 0;
  const body = new ReadableStream<Uint8Array>({
    async pull(controller) {
      while (offset <= end) {
        const { done, value } = await reader.read();
        if (done) throw new Error('Incomplete video');
        const base = offset;
        offset += value.byteLength;
        if (offset <= start) continue;
        controller.enqueue(value.subarray(Math.max(start - base, 0), end - base + 1));
        if (offset > end) {
          controller.close();
          void reader.cancel();
        }
        return;
      }
    },
    cancel: () => reader.cancel(),
  });
  return new Response(body, { status: 206, headers });
}
export default {
  async fetch(request: Request, env: Hosting, ctx: Context) {
    const path = new URL(request.url).pathname;
    if (
      path === '/documents/next-chapter.mp4' &&
      (request.method === 'GET' || request.method === 'HEAD')
    )
      return walkthrough(request, env);
    if (path.startsWith('/api/events/')) return eventResponse(request);
    if (!path.startsWith('/api/')) return env.ASSETS.fetch(request);
    const edge =
      typeof caches === 'undefined'
        ? undefined
        : (caches as CacheStorage & { default?: FeedCache }).default;
    return serveFeed(request, fetch, edge, ctx);
  },
};
