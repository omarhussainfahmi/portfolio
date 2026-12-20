// Image variants for small inline previews. Galleries and full-size links keep the source assets.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const dimensions = {};
const sources = [
  'images/next-chapter-cover',
  'art/book',
  'art/code',
  'images/stocklumo-home-dark',
  'images/stocklumo-market-overview',
  'images/stocklumo-watchlist',
  'images/stocklumo-stock-spotlight',
  'images/mirfaq-coastal-home',
  'images/mirfaq-dark-ar',
  'images/mirfaq-walking',
];
await mkdir('public/previews', { recursive: true });
for (const path of sources) {
  const photo = sharp('public/' + path + '.webp');
  const { width, height } = await photo.metadata();
  dimensions['/' + path + '.webp'] = { width, height };
  for (const size of [480, 800]) {
    await photo
      .clone()
      .resize({ width: size })
      .webp({ quality: 85, alphaQuality: 92, smartSubsample: true, effort: 5 })
      .toFile('public/previews/' + path.split('/').at(-1) + '-' + size + '.webp');
  }
}
await writeFile('src/data/preview-size.json', JSON.stringify(dimensions, null, 2) + '\n');
