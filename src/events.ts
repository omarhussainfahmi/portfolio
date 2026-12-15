export function recordEvent(name: string) {
  if (
    navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
  )
    return;
  void fetch('/api/events/' + name, {
    method: 'POST',
    headers: { 'X-Portfolio-Event': '1' },
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
    redirect: 'error',
  }).catch(() => {});
}
