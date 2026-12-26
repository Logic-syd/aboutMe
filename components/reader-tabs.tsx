import type { KeyboardEvent } from 'react';
import { projectPath } from '@/lib/project-address';
import { usePortfolioLanguage } from './portfolio-language';
import { followChapter, type ChapterNavigation } from './reader-navigation';

export function ReaderTabs({ slug, tabs, tab, onChapterChange }: {
  slug: string;
  tabs: { id: string; label: string; chapter?: string }[];
  tab: string;
} & Pick<ChapterNavigation, 'onChapterChange'>) {
  const { t } = usePortfolioLanguage();
  const prefix = `reader-${slug}`;
  const navigate = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.key === ' ') {
      event.preventDefault();
      (event.target as HTMLElement).click();
      return;
    }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = tabs.findIndex(item => item.id === tab);
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    const next = document.getElementById(`${prefix}-${tabs[index].id}-tab`);
    next?.focus();
    next?.click();
  };
  return <div className="reader-tabs" role="tablist" aria-label={t('Project details')} onKeyDown={navigate}>
    {tabs.map(item => <a role="tab" key={item.id} id={`${prefix}-${item.id}-tab`}
      href={item.id === 'overview' ? projectPath(slug) : `#${prefix}-${item.chapter ?? item.id}`}
      aria-selected={tab === item.id} aria-controls={`${prefix}-panel`} tabIndex={tab === item.id ? 0 : -1}
      onClick={event => {
        const id = followChapter(event);
        if (id !== undefined) onChapterChange(id);
      }}>{t(item.label)}</a>)}
  </div>;
}
