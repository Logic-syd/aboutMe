'use client';

import { projectPath } from '@/lib/project-address';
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
  return <div className="career-history-browser">
    <div className="career-history-picker" role="group" aria-labelledby="career-history-title">
      {experiences.map(experience => <button key={experience.id} id={`company-${experience.id}`}
        onClick={() => setSelectedId(experience.id)} aria-pressed={selectedId === experience.id} aria-controls={`career-experience-${experience.id}`}>
        <strong>{experience.company}</strong><span>{experience.dates}</span>
      </button>)}
    </div>
    <div id="career-history-detail" className="career-history-panels" aria-live="polite">
      {experiences.map(experience => <article key={experience.id} id={`career-experience-${experience.id}`} aria-labelledby={`company-${experience.id}`}
        className="career-history-detail" aria-hidden={selectedId !== experience.id} inert={selectedId !== experience.id}>
        <div className={`career-history-story ${workPhotos[experience.id] ? 'has-photo' : ''}`}>
          <div className="career-history-copy">
            <p className="career-role">{t(experience.role)} · {t(experience.city)}</p>
            <h4>{t(experience.domain).replace(' · ', '\u00a0· ')}</h4>
            <p className="experience-description">{t(experience.description)}</p>
            <div className="experience-case-links">
              {[experience.project, ...(experience.relatedProjects ?? [])].map(slug => {
                const project = projects.find(item => item.slug === slug);
                return project && <Link key={slug} className="text-link experience-case-link" prefetch={false} href={projectPath(slug)}>
                  {t(project.graphTitle ?? project.title)}
                </Link>;
              })}
            </div>
          </div>
          {workPhotos[experience.id] && <PhotoViewer photo={workPhotos[experience.id]} className="career-team-photo" sizes="(max-width: 800px) 212px, (max-width: 980px) 126px, (max-width: 1100px) 180px, 230px" />}
        </div>
      </article>)}
    </div>
  </div>;
}
