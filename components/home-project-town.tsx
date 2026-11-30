import Link from 'next/link';
import { PixelTown } from '@/components/pixel-town';
import { Text } from '@/components/portfolio-language';
import { UniverseArrow } from '@/components/universe-arrow';
import type { FeaturedProject } from '@/components/project-graph';

export function HomeProjectTown({ featured, children }: { featured: FeaturedProject[]; children: React.ReactNode }) {
  return <div className="project-explorer three-explorer project-world" data-world-view="town">
    <div className="world-toolbar"><p><Text>Explore my town</Text></p><Link className="world-list-toggle" href="/projects"><Text>All projects</Text><UniverseArrow /></Link></div>
    <div id="work-projects" className="project-explorer-workspace">
      <div className="world-viewport"><div className="world-town"><span id="town" className="world-anchor" /><PixelTown townOnly embedded directLinks /></div></div>
      <aside className="world-project-notes" aria-label="Selected work"><p className="world-notes-heading"><Text>Selected work</Text></p><ul className="world-featured-list">{featured.map(item => <li key={item.slug}><Link href={`/projects#${item.slug}`}><small><Text>{item.context}</Text></small><h3><Text>{item.title}</Text></h3></Link><Link className="world-case-entry" href={`/projects#${item.slug}`} aria-label={`Explore ${item.title}`}><Text>Explore</Text><UniverseArrow /></Link></li>)}</ul></aside>
    </div>
    <noscript>{children}</noscript>
  </div>;
}
