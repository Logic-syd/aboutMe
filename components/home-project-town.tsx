import Link from 'next/link';
import { PixelTown } from '@/components/pixel-town';
import { Text } from '@/components/portfolio-language';
import { UniverseArrow } from '@/components/universe-arrow';

export function HomeProjectTown({ children }: { children: React.ReactNode }) {
  return <div className="project-explorer three-explorer project-world" data-world-view="town">
    <div className="world-toolbar"><p><Text>Explore my town</Text></p></div>
    <div id="work-projects" className="project-explorer-workspace">
      <div className="world-viewport"><div className="world-town"><span id="town" className="world-anchor" /><PixelTown townOnly embedded /></div></div>
      <aside className="town-guide" aria-labelledby="town-guide-title">
        <div><h3 id="town-guide-title"><Text>Come play.</Text></h3><p><Text>Chess, catching trains, sorting bottles, learning languages — and a coffee map in the making.</Text></p></div>
        <Link className="town-projects-link" href="/projects"><span><Text>All projects</Text><UniverseArrow /></span><p><Text>Explore my work in energy, payments and real-time systems, alongside personal builds.</Text></p></Link>
      </aside>
    </div>
    <noscript>{children}</noscript>
  </div>;
}
