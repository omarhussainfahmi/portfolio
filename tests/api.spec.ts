import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import worker, { serveFeed } from '../server/worker';
import { githubConfig, isGithubSnapshot } from '../src/data/github';

const url = 'https://portfolio.example/api/github';
const repo = {
  id: 42,
  name: 'portfolio',
  description: 'A portfolio',
  language: 'TypeScript',
  private: false,
  updated_at: '2026-12-07',
  stargazers_count: 3,
};
const event = {
  id: '1',
  type: 'PushEvent',
  repo: { name: 'omarhussainfahmi/portfolio' },
  public: true,
  created_at: '2026-12-07',
};
const profile = { public_repos: 1, followers: 10, following: 2 };

test('the public feed sends only approved fields and coalesces cache keys', async () => {
  const entries = new Map<string, Response>();
  const pending: Promise<unknown>[] = [];
  const context = { waitUntil: (job: Promise<unknown>) => pending.push(job) };
  const cache = {
    match: async (key: Request) => entries.get(key.url)?.clone(),
    put: async (key: Request, value: Response) => {
      entries.set(key.url, value);
    },
  };
  const upstream: string[] = [];
  const fetcher = async (path: string, params?: RequestInit) => {
    expect(params?.redirect).toBe('manual');
    const h = new Headers(params?.headers);
    expect(h.has('cookie')).toBe(false);
    expect(h.has('authorization')).toBe(false);
    upstream.push(path);
    return Response.json(
      path.includes('repos?')
        ? [
            { ...repo, owner: { email: 'not-public' } },
            { ...repo, name: 'private-project', private: true },
          ]
        : path.includes('events/')
          ? [
              { ...event, payload: { message: 'not-public' } },
              { ...event, id: '2', public: false },
            ]
          : { ...profile, company: 'not-public', email: 'not-public' },
    );
  };
  const first = await serveFeed(
    new Request(url + '?user=somebody', {
      headers: { Cookie: 'demo=value', Authorization: 'ignored' },
    }),
    fetcher,
    cache,
    context,
  );
  expect(first.status).toBe(200);
  expect(first.headers.get('cache-control')).toContain('max-age=900');
  const parsed = await first.json();
  expect(isGithubSnapshot(parsed)).toBeTruthy();
  expect(parsed.profile).toEqual(profile);
  expect(parsed.repos).toHaveLength(1);
  expect(parsed.repos[0].html_url).toBe(githubConfig.profileUrl + '/portfolio');
  expect(JSON.stringify(parsed)).not.toContain('not-public');
  expect(parsed.events).toHaveLength(1);
  await Promise.all(pending);
  const second = await serveFeed(new Request(url + '?other=1'), fetcher, cache, context);
  expect(await second.json()).toEqual(parsed);
  expect(upstream).toHaveLength(3);
  for (const path of upstream)
    expect(path.startsWith('https://api.github.com/users/omarhussainfahmi')).toBeTruthy();
});

test('provider outages are bounded, sanitized and retryable', async () => {
  const request = new Request(url);
  const error = async () => {
    throw new Error('upstream diagnostics');
  };
  for (const [fetcher, status] of [
    [error, 503],
    [async () => new Response('upstream diagnostics', { status: 403 }), 429],
    [async () => new Response('', { status: 429 }), 429],
    [async () => Response.redirect('https://example.org/', 302), 503],
    [async () => new Response('', { status: 500 }), 503],
    [async () => new Response('malformed'), 502],
    [async () => Response.json([null]), 502],
    [async () => Response.json({ public_repos: -1 }), 502],
  ] as const) {
    const res = await serveFeed(request, fetcher);
    expect(res.status).toBe(status);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.text()).not.toContain('upstream diagnostics');
  }
});

test('worker handles the API and walkthrough and forwards other assets', async ({ request }) => {
  const routes = JSON.parse(await readFile('dist/_routes.json', 'utf8'));
  expect(routes.include).toEqual(['/api/*', '/documents/next-chapter.mp4']);
  expect(await readFile('dist/_worker.js', 'utf8')).toContain('ASSETS');
  const env = { ASSETS: { fetch: async (req: Request) => new Response(req.url) } };
  const ctx = { waitUntil: () => {} };
  const asset = await worker.fetch(
    new Request('https://portfolio.example/OmarHussainCV.pdf'),
    env,
    ctx,
  );
  expect(await asset.text()).toContain('/OmarHussainCV.pdf');
  const post = await worker.fetch(new Request(url, { method: 'POST' }), env, ctx);
  expect(post.status).toBe(405);
  expect(post.headers.get('allow')).toEqual('GET');
  expect((await request.get('/api/unknown')).status()).toBe(404);
  expect((await request.post('/api/github')).status()).toBe(405);
});

test('a provider outage keeps one dated public snapshot and never extends its age', async () => {
  const snapshot = { profile, repos: [], events: [], fetchedAt: Date.now() - 20 * 60 * 1000 };
  let entry = Response.json({ snapshot, retryAt: 0 });
  const cache = {
    match: async () => entry.clone(),
    put: async (_request: Request, value: Response) => {
      entry = value;
    },
  };
  const waits: Promise<unknown>[] = [];
  const ctx = { waitUntil: (job: Promise<unknown>) => waits.push(job) };
  let calls = 0;
  const offline = async () => {
    calls++;
    return new Response('', { status: 429 });
  };
  const res = await serveFeed(new Request(url), offline, cache, ctx);
  expect(res.status).toBe(200);
  expect(res.headers.get('cache-control')).toBe('no-store');
  expect(await res.json()).toEqual(snapshot);
  await Promise.all(waits);
  expect(calls).toBe(3);
  expect(await (await serveFeed(new Request(url + '?retry'), offline, cache, ctx)).json()).toEqual(
    snapshot,
  );
  expect(calls).toBe(3);
  entry = Response.json({
    snapshot: { ...snapshot, fetchedAt: Date.now() - 7 * 3600000 },
    retryAt: Date.now() + 60000,
  });
  expect((await serveFeed(new Request(url), offline, cache, ctx)).status).toBe(429);
  entry = Response.json({
    snapshot: { ...snapshot, repos: [{ html_url: 'https://example.org' }] },
    retryAt: Date.now() + 60000,
  });
  expect((await serveFeed(new Request(url), offline, cache, ctx)).status).toBe(429);
});

test('the first-paint theme script matches the build policy without unrestricted inline scripts', async () => {
  const policy = await readFile('dist/_headers', 'utf8');
  const directive = policy.match(/script-src [^;]+/)?.[0];
  expect(directive).not.toContain("'unsafe-inline'");
  for (const file of ['index.html', 'case-studies/mirfaq/index.html', '404.html']) {
    const page = await readFile('dist/' + file, 'utf8');
    const bootstrap = page.match(/<script>([\s\S]+?)<\/script>/)?.[1];
    expect(bootstrap).toContain('dataset.theme');
    const digest = createHash('sha256').update(bootstrap!).digest('base64');
    expect(directive).toContain("'sha256-" + digest + "'");
  }
});

test('a cold provider rate limit is briefly shared, then real data can recover', async () => {
  let entry: Response | undefined;
  const cache = {
    match: async () => entry?.clone(),
    put: async (_key: Request, response: Response) => {
      entry = response;
    },
  };
  const ctx = {
    waitUntil: (job: Promise<unknown>) => {
      void job;
    },
  };
  let calls = 0;
  const offline = async () => {
    calls++;
    return new Response('sensitive', { status: 429 });
  };
  for (const route of [url, url + '?other=2']) {
    const res = await serveFeed(new Request(route), offline, cache, ctx);
    expect(res.status).toBe(429);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ error: 'rate_limited' });
  }
  expect(calls).toBe(3);
  entry = Response.json({ failure: 429, retryAt: Date.now() - 1 });
  const working = async (path: string) =>
    Response.json(path.includes('repos?') ? [repo] : path.includes('events/') ? [event] : profile);
  expect((await serveFeed(new Request(url), working, cache, ctx)).status).toBe(200);
  expect((await serveFeed(new Request(url), offline, cache, ctx)).status).toBe(200);
  expect(calls).toBe(3);
});

test('walkthrough supports playback probes, seeks, suffixes and invalid ranges', async () => {
  const env = {
    ASSETS: {
      fetch: async () =>
        new Response('0123456789', {
          headers: { 'Content-Type': 'video/mp4', 'Content-Length': '10' },
        }),
    },
  };
  for (const [range, status, content, body] of [
    ['bytes=0-1', 206, 'bytes 0-1/10', '01'],
    ['bytes=3-', 206, 'bytes 3-9/10', '3456789'],
    ['bytes=-2', 206, 'bytes 8-9/10', '89'],
    ['bytes=10-', 416, 'bytes */10', ''],
    ['', 200, null, '0123456789'],
  ] as const) {
    const res = await worker.fetch(
      new Request('https://portfolio.example/documents/next-chapter.mp4', {
        headers: { Range: range },
      }),
      env,
      { waitUntil: () => {} },
    );
    expect(res.status).toBe(status);
    expect(res.headers.get('content-range')).toBe(content);
    expect(await res.text()).toBe(body);
  }
});
