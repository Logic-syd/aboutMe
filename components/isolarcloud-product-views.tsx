'use client';

import { usePortfolioLanguage } from '@/components/portfolio-language';
import Image from 'next/image';
import { displayImage } from '@/lib/image-assets';
import { useState } from 'react';
import type { Project } from '@/lib/projects';
import styles from './isolarcloud-case-study.module.css';

const views = [
  { label: 'Plant overview', title: 'Generation, storage and the grid', text: 'Solar generation, storage, consumption and the grid share one operational view. The wider platform supports residential, commercial and storage plants.' },
  { label: 'Plant devices', title: 'Connected devices', text: 'Batteries, hybrid inverters, communication modules and chargers have different measurements, relationships and available actions.' },
  { label: 'Energy analysis', title: 'Energy measurements and time ranges', text: 'Power, energy and battery state of charge represent different quantities. Dates, time zones, units and missing readings affect how users interpret them.' },
];

export function IsolarCloudProductViews({ project }: { project: Project }) {
  const { t } = usePortfolioLanguage();
  const [selected, setSelected] = useState(0);
  const screenshot = project.screenshots![selected];
  const view = views[selected];
  return <div className={styles.productViews}>
    <div className={styles.viewControls} role="group" aria-label={t('Explore iSolarCloud product screens')}>
      {views.map((item, index) => <button type="button" key={item.label} aria-pressed={selected === index} onClick={() => setSelected(index)}>{t(item.label)}</button>)}
    </div>
    <figure className={styles.productFigure}>
      <a href={screenshot.src} target="_blank" rel="noopener noreferrer" aria-label={`${t('Open full screenshot')}: ${t(view.label)}`}>
        <Image src={displayImage(screenshot.src)} alt={t(screenshot.alt)} width={screenshot.width} height={screenshot.height} sizes="auto, (max-width: 700px) 92vw, 1152px" />
        <span className={styles.imageAction}>{t('Open full image')}</span>
      </a>
      <figcaption><div><h3>{t(view.title)}</h3><p>{t(view.text)}</p></div></figcaption>
    </figure>
    <p className={styles.sourceNote}>{t('Screens from the public')} <a href={project.screenshotCredit!.href} target="_blank" rel="noopener noreferrer">{t('iSolarCloud European visitor demo ↗')}</a>{t('. They illustrate the product context; the contribution sections describe my own frontend work.')}</p>
  </div>;
}
