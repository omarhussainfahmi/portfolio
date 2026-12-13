// Export the orthographic layers without cropping so the projection stays registered at any size.
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const source = process.argv[2];
if (!source) throw new Error('Supply the directory containing the Blender renders.');
const layers = ['foundation', 'data', 'logic', 'interface'];
const target = resolve('public/art');
await mkdir(target, { recursive: true });
for (const name of layers) {
  for (const width of [720, 1440]) {
    const info = await sharp(resolve(source, name + '.png'))
      .resize(width)
      .webp({ quality: width === 720 ? 85 : 89, alphaQuality: 95, effort: 6, smartSubsample: true })
      .toFile(resolve(target, name + '-' + width + '.webp'));
    const avif = await sharp(resolve(source, name + '.png'))
      .resize(width)
      .avif({ quality: width === 720 ? 55 : 61, effort: 6 })
      .toFile(resolve(target, name + '-' + width + '.avif'));
    console.log(name, width, info.size, avif.size);
  }
}
const model = await sharp({
  create: { width: 1440, height: 1440, channels: 4, background: '#00000000' },
})
  .composite(layers.map((name) => ({ input: resolve(target, name + '-1440.webp') })))
  .png()
  .toBuffer();
await sharp(model)
  .resize(800)
  .flatten({ background: '#090913' })
  .png()
  .toFile(resolve(source, 'assembly-check.png'));
await sharp(model)
  .resize(800)
  .webp({ quality: 86, effort: 6 })
  .toFile(resolve(target, 'assembly.webp'));
for (const name of ['book', 'code']) {
  const info = await sharp(resolve(source, name + '.png'))
    .resize(1080)
    .webp({ quality: 88, effort: 6, smartSubsample: true })
    .toFile(resolve(target, name + '.webp'));
  console.log(name, info.size);
}
