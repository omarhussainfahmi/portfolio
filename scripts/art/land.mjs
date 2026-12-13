// Sample Natural Earth's 1:110m land polygons into compact runs of dots.
// Usage: node scripts/art/land.mjs /path/to/ne_110m_land.geojson
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const input = await readFile(process.argv[2]);
if (
  createHash('sha256').update(input).digest('hex') !==
  '9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9'
)
  throw new Error('Expected the Natural Earth v5.1.2 land file. See docs/SOURCES.md.');
const polygons = JSON.parse(input).features.map((feature) => feature.geometry.coordinates);
function inside(ring, x, y) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i],
      [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
const grid = [];
const rows = 112;
for (let row = 0; row < rows; row++) {
  const lat = ((row + 0.5) * 180) / rows - 90;
  const count = Math.round(2 * rows * Math.cos((lat * Math.PI) / 180));
  const spans = [count];
  let onLand = false;
  for (let i = 0; i < count; i++) {
    const lon = ((i + 0.5) * 360) / count - 180;
    const hit = polygons.some(
      ([outer, ...holes]) =>
        inside(outer, lon, lat) && !holes.some((hole) => inside(hole, lon, lat)),
    );
    if (onLand !== hit) {
      spans.push(i);
      onLand = hit;
    }
  }
  if (onLand) spans.push(count);
  grid.push(spans);
}
await writeFile(
  'src/data/land.json',
  '[\n  ' + grid.map((row) => JSON.stringify(row)).join(',\n  ') + '\n]\n',
);
