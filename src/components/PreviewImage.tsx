import type { ImgHTMLAttributes } from 'react';
import imageSizes from '../data/preview-size.json';

const dimensions: Record<string, { width: number; height: number }> = imageSizes;

export function PreviewImage({
  src,
  sizes,
  alt = '',
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { src: string; sizes: string }) {
  const size = dimensions[src];
  const base =
    '/previews/' +
    src
      .split('/')
      .at(-1)
      ?.replace(/\.webp$/, '');
  const srcSet = size
    ? base + '-480.webp 480w, ' + base + '-800.webp 800w, ' + src + ' ' + size.width + 'w'
    : undefined;
  // Lazy screenshots have an explicit aspect ratio. Use the actual slot when supported.
  const slot = size && props.loading === 'lazy' ? `auto, ${sizes}` : sizes;
  return (
    <img src={src} srcSet={srcSet} sizes={slot} alt={alt} {...size} decoding="async" {...props} />
  );
}
