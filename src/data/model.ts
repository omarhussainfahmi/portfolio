export const modelParts = ['interface', 'logic', 'data', 'foundation'] as const;
export type Part = (typeof modelParts)[number];
// Use the same source selection for prerendered preloads and for the mounted model.
export const modelSizes =
  '(max-width: 760px) min(88vw, 45svh, 480px), (max-width: 1500px) min(48vw, 75svh), 750px';
export function modelImages(part: Part, format: 'avif' | 'webp') {
  const root = '/art/' + part;
  return root + '-720.' + format + ' 720w, ' + root + '-1440.' + format + ' 1440w';
}
