import { highlights } from '@/lib/project-catalog';
import { projectPath } from '@/lib/project-address';
import Link from 'next/link';
import { UniverseArrow } from '@/components/universe-arrow';
import { PixelTown } from '@/components/pixel-town';
import { Text } from '@/components/portfolio-language';

export function HomeProjectTown({ children }: { children: React.ReactNode }) {
  return <div className="project-explorer three-explorer project-world" data-world-view="town">
    <div id="work-projects" className="project-explorer-workspace">
      <div className="town-guide">
        {highlights.map(({ slug, chapter, title, tech, summary }) => (
          <Link key={slug} prefetch={false} href={chapter === 'overview' ? projectPath(slug) : `${projectPath(slug)}#reader-${slug}-${chapter}`} className="town-case" aria-labelledby={`featured-${slug}`}>
            <h3 id={`featured-${slug}`}><Text>{title}</Text></h3>
            <span className="town-tech">{tech}</span>
            <UniverseArrow />
            <p><Text>{summary}</Text></p>
          </Link>
        ))}
      </div>
      <div className="world-viewport"><div className="world-town"><span id="town" className="world-anchor" /><PixelTown townOnly embedded /></div></div>
    </div>
    <noscript>{children}</noscript>
  </div>;
}
