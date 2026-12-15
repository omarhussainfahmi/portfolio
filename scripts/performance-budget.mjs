import { execFileSync, spawn } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const url = 'http://127.0.0.1:4173/';
const dir = await mkdtemp(join(tmpdir(), 'portfolio-audit-'));
const server = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1'],
  { stdio: 'inherit' },
);
try {
  for (let i = 0; i < 40; i++) {
    if (server.exitCode !== null) throw Error('Preview could not start');
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  const scores = [];
  for (let i = 0; i < 3; i++) {
    const output = join(dir, String(i));
    execFileSync(process.execPath, ['scripts/performance-check.mjs'], {
      stdio: 'inherit',
      env: { ...process.env, PORTFOLIO_URL: url, CAPTURE_DIR: output },
    });
    const report = JSON.parse(await readFile(join(output, 'lighthouse.json'), 'utf8'));
    if (report.runtimeError || report.audits['cumulative-layout-shift'].numericValue > 0.1)
      throw Error('Failed page load or excessive layout shift');
    scores.push(report.categories.performance.score);
  }
  const median = scores.sort((a, b) => a - b)[1];
  console.log('Median mobile Lighthouse', median);
  if (!Number.isFinite(median) || median < 0.95) throw Error('Mobile performance below 95');
} finally {
  server.kill();
}
