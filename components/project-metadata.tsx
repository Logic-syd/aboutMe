import { siteUrl } from '@/lib/profile';
import { projectKey, projectPath } from '@/lib/project-address';
import { isHighlighted } from '@/lib/project-catalog';
import type { Project } from '@/lib/projects';

const collectionDescription = 'Explore Yidan Shao’s projects: language learning, little games, energy platforms and the engineering behind them.';

// React hoists these into the document head on initial load and subsequent
// history changes, including closing a reader without a Next.js navigation.
export function ProjectMetadata({ project }: { project?: Project }) {
  const title = `${project?.title ?? 'Projects'} | Yidan Shao`;
  const description = project?.description ?? collectionDescription;
  const collection = siteUrl + '/projects';
  const url = project ? siteUrl + projectPath(project.slug) : collection;
  const image = project && `${siteUrl}/images/share/${projectKey(project.slug)}.jpg`;
  const alt = project && `${project.title} by Yidan Shao. ${project.shortTitle}.`;
  return <>
    <title>{title}</title>
    <link rel="canonical" href={project && isHighlighted(project.slug) ? url : collection} />
    <meta name="description" content={description} />
    <meta property="og:url" content={url} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Yidan Shao" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
    <meta name="twitter:title" content={title} />
    <meta name="twitter:description" content={description} />
    {image && <>
      <meta property="og:image" content={image} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={alt} />
      <meta name="twitter:image" content={image} />
      <meta name="twitter:image:alt" content={alt} />
    </>}
  </>;
}
