import type { MouseEvent } from 'react';

export type ChapterNavigation = {
  chapterId: string;
  onChapterChange: (id: string) => void;
};

// Keep normal anchor behavior for opening a chapter in another tab.
// Use the existing catalog entry's filter and return position on Back/Forward.
export function followChapter(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  return selectChapter(event.currentTarget.hash);
}

export function selectChapter(hash: string) {
  if (window.location.hash !== hash) window.history.pushState({ ...window.history.state }, '', hash || window.location.pathname + window.location.search);
  return hash.slice(1);
}

export function visitChapter(event: MouseEvent<HTMLAnchorElement>) {
  const id = followChapter(event);
  if (!id) return;
  const chapter = document.getElementById(id);
  if (!chapter) return;
  chapter.setAttribute('tabindex', '-1');
  chapter.focus({ preventScroll: true });
  chapter.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}
