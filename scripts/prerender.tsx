import { stat, copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve, dirname } from 'node:path';
import { build, createServer, loadEnv } from 'vite';
import { projects } from '../src/data/projects';
import { articles } from '../src/data/blog';
import { defaultOrigin, pageMetadata } from '../src/data/metadata';
import { siteConfig } from '../src/data/siteConfig';
import { modelImages, modelParts, modelSizes } from '../src/data/model';
const origin = (
  process.env.VITE_SITE_URL ||
  loadEnv('production', process.cwd(), 'VITE_').VITE_SITE_URL ||
  defaultOrigin
).replace(/\/$/, '');
if (new URL(origin).protocol !== 'https:')
  throw new Error('VITE_SITE_URL must be a public HTTPS origin.');
const routes = [
  '/',
  '/blog',
  '/privacy',
  '/terms',
  ...projects.map((p) => `/projects/${p.slug}`),
  ...projects.flatMap((p) => (p.caseStudy ? [p.caseStudy] : [])),
  ...articles.map((a) => `/blog/${a.slug}`),
];
const fontFiles = (await readdir('dist/assets')).filter((name) =>
  /^(inter|manrope)-latin-wght-normal-.*\.woff2$/.test(name),
);
for (const family of ['inter', 'manrope']) {
  await copyFile(
    resolve('node_modules/@fontsource-variable', family, 'LICENSE'),
    resolve('dist', family + '-license.txt'),
  );
}
const fontPreloads = fontFiles
  .map(
    (name) =>
      `<link rel="preload" href="/assets/${name}" as="font" type="font/woff2" crossorigin fetchpriority="low"/>`,
  )
  .join('');
// Load the base first. The other three plates are discovered in the picture elements.
const partPreloads = modelParts
  .filter((part) => part === 'foundation')
  .map(
    (part) =>
      `<link rel="preload" as="image" type="image/avif" imagesrcset="${modelImages(part, 'avif')}" imagesizes="${modelSizes}" fetchpriority="high"/>`,
  )
  .join('');
// Restore a saved theme before first paint without a parser-blocking network trip.
// The production policy allows only the precise bootstrap emitted by this build.
const bootstrap = (await readFile('public/theme.js', 'utf8')).replaceAll('\r\n', '\n').trim();
const digest = createHash('sha256').update(bootstrap).digest('base64');
const policy = await readFile('public/_headers', 'utf8');
if (!policy.includes("script-src 'self'")) throw new Error('Missing script policy');
await writeFile(
  'dist/_headers',
  policy.replace("script-src 'self'", `script-src 'self' 'sha256-${digest}'`),
);
const template = (await readFile('dist/index.html', 'utf8')).replace(
  '<script src="/theme.js"></script>',
  `<script>${bootstrap}</script>`,
);
const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { render } = (await vite.ssrLoadModule('/src/entry-server.tsx')) as {
    render: (path: string) => Promise<string>;
  };
  for (const path of [...routes, '/404']) {
    const m = pageMetadata(path);
    const image = m.image ? origin + m.image : null;
    const tags = `<title>${escape(m.title)}</title><meta name="description" content="${escape(m.description)}"/><meta name="robots" content="${m.known ? 'index,follow' : 'noindex,follow'}"/><link rel="canonical" href="${origin}${path}"/><meta property="og:site_name" content="Omar Hussain Fahmi Portfolio"/><meta property="og:image:alt" content="Omar Hussain Fahmi - developer portfolio"/><meta property="og:title" content="${escape(m.title)}"/><meta property="og:description" content="${escape(m.description)}"/><meta property="og:type" content="${m.type}"/><meta property="og:url" content="${origin}${path}"/><meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}"/><meta name="twitter:title" content="${escape(m.title)}"/><meta name="twitter:description" content="${escape(m.description)}"/>${image ? `<meta property="og:image" content="${image}"/><meta name="twitter:image" content="${image}"/>` : ''}`;
    const person =
      path === '/'
        ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: siteConfig.name, url: origin, jobTitle: siteConfig.title, email: siteConfig.email, sameAs: [siteConfig.github, siteConfig.linkedin], address: { '@type': 'PostalAddress', addressLocality: 'Jeddah', addressCountry: 'SA' }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Jordan' }, knowsLanguage: ['Arabic', 'English'] }).replace(/</g, '\\u003c')}</script>`
        : '';
    const output = template
      // Start painting the four parts before the already-prerendered home page hydrates.
      .replace(
        '<script type="module"',
        path === '/' ? '<script type="module" fetchpriority="low"' : '<script type="module"',
      )
      .replace(/<title>.*?<\/title>/, '')
      .replace('<!--seo-->', (path === '/' ? partPreloads : '') + fontPreloads + tags + person)
      .replace('<div id="root">', `<div id="root" data-path="${path}">`)
      .replace('<!--app-->', await render(path));
    const file = resolve(
      'dist',
      path === '/404' ? '404.html' : path === '/' ? 'index.html' : `${path.slice(1)}/index.html`,
    );
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, output);
    console.log(`Prerendered ${path}`);
  }
  await writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((path) => `<url><loc>${escape(origin + path)}</loc></url>`).join('')}</urlset>`,
  );
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
} finally {
  await vite.close();
}
// The Pages direct-upload package includes a self-contained Module Worker.
const videoSize = await stat('dist/documents/next-chapter.mp4').then(
  (file) => file.size,
  () => 0,
);
await build({
  configFile: false,
  define: { __WALKTHROUGH_SIZE__: String(videoSize) },
  build: {
    target: 'es2022',
    emptyOutDir: false,
    copyPublicDir: false,
    sourcemap: false,
    lib: { entry: resolve('server/entry.ts'), formats: ['es'], fileName: () => '_worker.js' },
  },
});
