import type { MetadataRoute } from 'next';
import { highlights } from '@/lib/project-catalog';
import { projectPath } from '@/lib/project-address';
import { siteUrl } from '@/lib/profile';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/projects', ...highlights.map(({ slug }) => projectPath(slug))]
    .map(path => ({ url: siteUrl + path }));
}
