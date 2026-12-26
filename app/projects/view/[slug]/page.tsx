import { projects } from '@/lib/projects';
import { projectKey } from '@/lib/project-address';
export { default, metadata } from '../../page';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(project => ({ slug: projectKey(project.slug) }));
}
