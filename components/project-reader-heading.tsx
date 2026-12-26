import { siteUrl } from '@/lib/profile';
import { projectKey, projectPath } from '@/lib/project-address';
import { isHighlighted } from '@/lib/project-catalog';
import type { Project } from '@/lib/projects';
import { usePortfolioLanguage } from './portfolio-language';
import { ProjectPlanet } from './project-planet';

function CaseMetadata({ project }: { project: Project }) {
  const url = siteUrl + projectPath(project.slug);
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: project.title,
    description: project.description,
    author: { '@type': 'Person', name: 'Yidan Shao', url: siteUrl },
    image: `${siteUrl}/images/share/${projectKey(project.slug)}.jpg`,
    url, mainEntityOfPage: url,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }} />;
}

export function ProjectReaderHeading({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = usePortfolioLanguage();
  const Title = isHighlighted(project.slug) ? 'h1' : 'h2';
  return <div className="reader-heading">
    {Title === 'h1' && <CaseMetadata project={project} />}
    <div>
      <p>{project.kind === 'commercial' && <>{t(project.organization)} / </>}{t(project.category)}</p>
      <Title id={`reader-${project.slug}-title`}>{t(project.title)}</Title>
    </div>
    <ProjectPlanet project={project} />
    <button className="reader-close" onClick={onClose} aria-label={t('Close project')}>×</button>
  </div>;
}
