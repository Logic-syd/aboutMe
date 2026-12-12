import type { Project } from '@/lib/projects';
import { usePortfolioLanguage } from '@/components/portfolio-language';

export function Diagram({ project, compact = false }: { project: Project; compact?: boolean }) {
  const { t } = usePortfolioLanguage();
  return (
    <figure className={`diagram diagram-${project.slug} ${compact ? 'diagram-compact' : ''}`}>
      <div className="diagram-grid" aria-hidden="true" />
      <div className="diagram-top"><span>{t('Workflow')}</span></div>
      <div className="diagram-flow">
        {project.flow.map((item, index) => <div className="flow-item" key={item}>
          <div className="flow-node"><span className="node-index">0{index + 1}</span><span>{t(item)}</span><span className="node-dot" aria-hidden="true" /></div>
          {index < 2 && <div className="flow-line" aria-hidden="true"><span>↓</span></div>}
        </div>)}
      </div>
      <figcaption>{t('Illustrative workflow · Not a product screenshot')}</figcaption>
    </figure>
  );
}
