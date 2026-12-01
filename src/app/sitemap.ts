import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getPublishedPostSitemapRows } from '@/lib/cms/public-data';

const baseUrl = 'https://www.akacons.vn';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Keep the XML response request-time rendered; the tagged fetch remains Data Cacheable.
  headers();
  const paths = [
    { path: '', priority: 1, changeFrequency: 'weekly' as const },
    { path: '/lien-he', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/tin-tuc', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/project-reference/du-an/vinhomes-royal-island.html', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/project-reference/du-an/the-fullton.html', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/project-reference/du-an/s-hill-villa.html', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/project-reference/du-an/nha-pho-hai-duong.html', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/project-reference/du-an/khach-san-imperial-lang-son.html', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/project-reference/du-an/imperial-palace-da-lat.html', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/project-reference/du-an/biet-thu-phu-ninh.html', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/project-reference/du-an/biet-thu-garden-hill.html', priority: 0.7, changeFrequency: 'monthly' as const },
  ];
  const posts = await getPublishedPostSitemapRows();
  const pages = paths.map(({ path, ...metadata }) => ({ url: `${baseUrl}${path}`, ...metadata }));
  const articles = (posts || []).map((post) => ({ url: `${baseUrl}/tin-tuc/${post.slug}`, ...(post.updated_at ? { lastModified: new Date(post.updated_at) } : {}), changeFrequency: 'monthly' as const, priority: 0.7 }));
  return [...pages, ...articles];
}
