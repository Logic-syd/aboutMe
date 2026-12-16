import Link from 'next/link';
import { PixelTown } from '@/components/pixel-town';
import { Text } from '@/components/portfolio-language';

const highlights = [
  {
    slug: 'renewable-energy-api', title: 'Energy API platform',
    summary: 'I led European delivery of the React and TypeScript frontend and built the online API debugger.',
  },
  {
    slug: 'operations-monitoring', title: 'State Grid',
    summary: 'On a project of around 1,000 people, I designed components and work orders for service staff and field crews.',
  },
  {
    slug: 'sports-education', title: 'AI sports assessment',
    summary: 'I moved the exam UI from jQuery to React and redrew only the Canvas elements changed by WebSocket updates.',
  },
  {
    slug: 'wordweave', title: 'Wordweave',
    summary: 'I added checkpoints to GitHub Actions. After a failure, three more AI calls finished the missing article.',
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
