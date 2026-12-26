'use client';

import dynamic from 'next/dynamic';
import { visitChapter } from './reader-navigation';
import { CaseChapter, CaseIntro } from '@/components/case-chapter';
import { ApiCaseFacts, ApiProductChapter, ApiEngineeringChapter } from '@/components/api-case-content';
import { usePortfolioLanguage } from '@/components/portfolio-language';
import { caseIntroductions, caseDemos } from '@/lib/project-case-introductions';
import type { Project } from '@/lib/projects';
import { ProjectReaderHeading } from './project-reader-heading';
import { ProjectContactLinks } from './project-contact-links';

const ApiDemo = dynamic(() => import('./api-platform-demo').then(module => module.ApiPlatformDemo));

export function ApiProjectReader({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = usePortfolioLanguage();
  const prefix = `reader-${project.slug}`;
  const introduction = caseIntroductions['renewable-energy-api'];
  const demo = caseDemos['renewable-energy-api'];
  const chapters = [
    { id: 'demo', label: 'Try API debugging' },
    { id: 'tools', label: 'Platform tools' },
    { id: 'engineering', label: 'Engineering notes' },
  ];

  return <section className="project-reader api-project-reader" id={prefix} tabIndex={-1} aria-labelledby={`${prefix}-title`}>
    <CaseIntro>
      <ProjectReaderHeading project={project} onClose={onClose} />
      <p className="reader-description">{t(introduction.description)}</p>
      <div className="api-reader-ownership"><h3>{t(introduction.role)}</h3><p>{t(introduction.contribution)}</p></div>
      <ApiCaseFacts />
      <nav className="api-reader-contents" aria-label={t('In this project')}>{chapters.map(chapter => <a key={chapter.id} href={`#${prefix}-${chapter.id}`} onClick={visitChapter}>{t(chapter.label)} <span aria-hidden="true">↓</span></a>)}</nav>
    </CaseIntro>

    <CaseChapter id={`${prefix}-demo`} title={t(demo.title)} description={t(demo.description)} layout="demo"><div className="reader-demo"><ApiDemo /></div></CaseChapter>
    <ApiProductChapter id={`${prefix}-tools`} />
    <CaseChapter id={`${prefix}-scope`} title={t('My frontend work')}><ul className="api-reader-contributions">{project.responsibilities.map(item => <li key={item}>{t(item)}</li>)}</ul></CaseChapter>
    <ApiEngineeringChapter id={`${prefix}-engineering`} expanded />

    <div className="reader-actions api-reader-ending">
      <ProjectContactLinks />
      <button onClick={onClose}>{t('Close project')} ×</button>
    </div>
  </section>;
}
