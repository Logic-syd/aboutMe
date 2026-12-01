import type { NextConfig } from 'next';
import { projects } from './lib/projects';
const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/projects/data-export-center', destination: '/projects#reader-isolarcloud-data-access', permanent: true },
      ...projects.map(project => ({ source: `/projects/${project.slug}`, destination: `/projects#${project.slug}`, permanent: true })),
    ];
  },
};
export default nextConfig;
