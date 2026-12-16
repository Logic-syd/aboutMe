'use client';

import { useSyncExternalStore } from 'react';
import { usePortfolioLanguage } from './portfolio-language';

// Hargreaves invented the spinning jenny around 1764 and patented it in 1770.
// https://www.britannica.com/biography/James-Hargreaves
const inventionYear = 1764;
const currentYear = () => new Date().getUTCFullYear();
const subscribeNothing = () => () => {};

export function SpinningJennyNote({ buildYear }: { buildYear: number }) {
  const { t } = usePortfolioLanguage();
  // Hydrate with the static page's year before reading the visitor's calendar.
  const year = useSyncExternalStore(subscribeNothing, currentYear, () => buildYear);
  const note = t('About {years} years after the invention of the spinning jenny, garment manufacturing is still labour-intensive.');
  return <p className="skills-note">{note.replace('{years}', String(year - inventionYear))}</p>;
}
