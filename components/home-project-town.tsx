import Link from 'next/link';
import { PixelTown } from '@/components/pixel-town';
import { Text } from '@/components/portfolio-language';

const highlights = [
  {
    slug: 'renewable-energy-api', title: 'Energy API platform',
    summary: 'I led frontend delivery for the European launch of Sungrow’s portal, designed the API debugger and defined API contracts with backend engineers.',
  },
  {
    slug: 'wordweave', title: 'Weavie',
    summary: 'I built an AI language app. A checkpoint let me finish the second article with 7 more model calls, leaving the first intact.',
  },
  {
    slug: 'sports-education', title: 'AI sports assessment',
    summary: 'When we scaled from 2 to 8 camera feeds, I helped fix freezes by reworking stream setup and cleanup.',
  },
  {
    slug: 'medical-curriculum', title: '3D curriculum explorer',
    summary: 'A backend engineer and I launched the new course system in about 6 weeks. I built the React and Three.js frontend.',
  },
];

export function HomeProjectTown({ children }: { children: React.ReactNode }) {
  return <div className="project-explorer three-explorer project-world" data-world-view="town">
    <div id="work-projects" className="project-explorer-workspace">
      <div className="world-viewport"><div className="world-town"><span id="town" className="world-anchor" /><PixelTown townOnly embedded /></div></div>
      <div className="town-guide">
        {highlights.map(({ slug, title, summary }) => (
          <Link key={slug} href={`/projects#${slug}`} className="town-case" aria-labelledby={`featured-${slug}`}>
            <h3 id={`featured-${slug}`}><Text>{title}</Text></h3>
            <p><Text>{summary}</Text></p>
          </Link>
        ))}
      </div>
    </div>
    <noscript>{children}</noscript>
  </div>;
}
