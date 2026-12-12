import type { Project } from '@/lib/projects';
import { usePortfolioLanguage } from './portfolio-language';
import { ProjectPlanet } from './project-planet';

export function ProjectReaderHeading({ project, onClose }: { project: Project; onClose: () => void }) {
  const { t } = usePortfolioLanguage();
  return <div className="reader-heading">
    <div>
      <p>{project.kind === 'commercial' && <>{t(project.organization)} / </>}{t(project.category)}</p>
      <h2 id={`reader-${project.slug}-title`}>{t(project.title)}</h2>
    </div>
    <ProjectPlanet project={project} />
    <button className="reader-close" onClick={onClose} aria-label={t('Close project')}>×</button>
  </div>;
}
