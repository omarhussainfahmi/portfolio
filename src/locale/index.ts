type Messages = Record<string, string>;
let messages: Messages | undefined;
export function installArabic(entries: Messages) {
  messages = entries;
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'ar';
}
export const arabic = () => !!messages;
export function t(text: string): string {
  if (!messages || !text.trim()) return text;
  const key = text.trim().replace(/\s+/g, ' ');
  const parts = key.split(/( \| | · | - Case Study|Enlarge: )/);
  const translation =
    messages[key] ??
    (parts.length > 1
      ? parts
          .map((part) =>
            part === ' - Case Study'
              ? ' – دراسة حالة'
              : part === 'Enlarge: '
                ? 'تكبير الصورة – '
                : (messages?.[part] ?? part),
          )
          .join('')
      : undefined);
  return translation ? text.replace(/\S[\s\S]*\S|\S/, () => translation) : text;
}
export function changeLanguage() {
  const lang = arabic() ? 'en' : 'ar';
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  location.assign(url.href);
}
// Translate only display strings. Keep route names, form values, keys and component state intact.
export function localize<P>(props: P): P {
  if (!messages || !props || typeof props !== 'object') return props;
  const out = { ...props } as Record<string, unknown>;
  for (const attr of ['aria-label', 'title', 'alt', 'placeholder', 'children']) {
    const value = out[attr];
    if (typeof value === 'string') out[attr] = t(value);
    else if (attr === 'children' && Array.isArray(value))
      out[attr] = value.map((item) => (typeof item === 'string' ? t(item) : item));
  }
  return out as P;
}
