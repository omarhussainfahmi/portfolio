import type { MouseEvent } from 'react';
import type { NavigateFunction } from 'react-router-dom';

export function openProject(e: MouseEvent, navigate: NavigateFunction) {
  if (
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.shiftKey ||
    !document.startViewTransition ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.motion === 'off'
  )
    return;
  const link = (e.target as Element).closest<HTMLAnchorElement>(
    'a[href^="/projects/"],a[href^="/case-studies/"]',
  );
  if (
    !link ||
    link.target ||
    link.hash ||
    link.closest('.recruiter') ||
    link.pathname === location.pathname
  )
    return;
  const origin = link.closest('.project-card,.detail-hero,.study-index>a,.related-projects a');
  const art =
    origin?.querySelector<HTMLElement>(
      '.project-art,.video-showcase,.detail-cover,.study-thumb,[data-project]',
    ) || origin?.querySelector<HTMLElement>('img');
  if (!art) return;
  e.preventDefault();
  const path = link.pathname;
  const old = art.closest('article');
  art.style.viewTransitionName = 'project-cover';
  const root = document.documentElement;
  root.classList.add('changing-project');
  let next: HTMLElement | null = null;
  const transition = document.startViewTransition(async () => {
    art.style.viewTransitionName = '';
    navigate(path);
    const until = performance.now() + 900;
    while (performance.now() < until) {
      await new Promise(requestAnimationFrame);
      const target = document.querySelector<HTMLElement>('.detail-page .detail-cover');
      if (target && target.closest('article') !== old && location.pathname === path) {
        next = target;
        next.style.viewTransitionName = 'project-cover';
        window.scrollTo({ top: 0, behavior: 'instant' });
        break;
      }
    }
  });
  const clear = () => {
    root.classList.remove('changing-project');
    art.style.viewTransitionName = '';
    if (next) next.style.viewTransitionName = '';
  };
  transition.finished.then(clear, clear);
}
