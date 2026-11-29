'use client';

import { useState } from 'react';
import Link from 'next/link';
import { experiences } from '@/lib/experience';
import { projects } from '@/lib/projects';
import { workPhotos } from '@/lib/about';
import { PhotoViewer } from '@/components/photo-viewer';
import { usePortfolioLanguage } from '@/components/portfolio-language';

export function CareerExperience() {
  const { t } = usePortfolioLanguage();
  const [selectedId, setSelectedId] = useState(experiences[0].id);
  const selected = experiences.find(experience => experience.id === selectedId)!;
  return <div className="career-history-browser">
    <div className="career-history-picker" aria-label="Choose a work experience">{experiences.map(experience => <button key={experience.id} onClick={() => setSelectedId(experience.id)} aria-pressed={selectedId === experience.id} aria-controls="career-history-detail"><strong>{experience.company}</strong><span>{t(experience.city)}</span></button>)}</div>
    <article id="career-history-detail" className="career-history-detail" aria-live="polite">
      <p className="eyebrow">{t(selected.city)} / {t(selected.domain)}</p><h3>{selected.company}</h3><div className={`career-history-story ${workPhotos[selected.id] ? 'has-photo' : ''}`}><p className="experience-description">{t(selected.description)}</p>{workPhotos[selected.id] && <PhotoViewer photo={workPhotos[selected.id]} className="career-team-photo" sizes="(max-width: 800px) 380px, (max-width: 1100px) 180px, 230px" />}</div>
      <div className="experience-case-links">{[selected.project, ...(selected.relatedProjects ?? [])].map(slug => <Link key={slug} className="text-link experience-case-link" href={`/projects/${slug}`}>{t(projects.find(project => project.slug === slug)?.title ?? '')}</Link>)}</div>
    </article>
  </div>;
}
