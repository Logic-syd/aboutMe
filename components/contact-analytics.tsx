'use client';

import { useEffect } from 'react';
import { recordActivity, type ContactEvent } from '@/lib/activity';

// Exact matches keep repository, chapter and internal Connect links out of the totals.
const contacts = new Map<string, ContactEvent>([
  ['/Yidan-Shao-CV.pdf', 'cv'],
  ['mailto:yidanshao622@gmail.com', 'email'],
  ['https://linkedin.com/in/yidanshao/', 'linkedin'],
  ['https://github.com/Logic-syd', 'github'],
]);

function onClick(click: MouseEvent) {
  if (click.defaultPrevented || !(click.target instanceof Element)) return;
  if (click.button !== (click.type === 'auxclick' ? 1 : 0)) return;
  const link = click.target.closest('a[href]');
  const event = contacts.get(link?.getAttribute('href') ?? '');
  if (event && (event !== 'cv' || link?.hasAttribute('download'))) recordActivity({ event });
}

export function ContactAnalytics() {
  useEffect(() => {
    document.addEventListener('click', onClick);
    document.addEventListener('auxclick', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('auxclick', onClick);
    };
  }, []);
  return null;
}
