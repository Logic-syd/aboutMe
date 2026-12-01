import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/profile';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/` }, { url: `${siteUrl}/projects` }];
}
