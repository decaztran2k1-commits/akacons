import 'server-only';

import { PUBLIC_POSTS_CACHE_TAG, PUBLIC_PROJECTS_CACHE_TAG, PUBLIC_PROJECT_IMAGES_CACHE_TAG } from '@/lib/cms/public-cache-tags';

type PostListRow = { title: string; slug: string; excerpt: string; featured_image_url: string | null; published_at: string | null; cms_categories: unknown };
type PostSitemapRow = { slug: string; updated_at: string | null };
export type PublicPost = {
  title: string; excerpt: string; content: unknown; featured_image_url: string | null; featured_image_alt: string | null;
  published_at: string | null; seo_title: string | null; meta_description: string | null; canonical_url: string | null;
  og_title: string | null; og_description: string | null; og_image_url: string | null;
};
export type PublicProject = {
  id: string; title: string; slug: string; kind: string; location: string; effect: string;
  area_m2: string; client_name: string; summary: string; cover_image_url: string;
  cover_image_alt: string; seo_title: string | null; meta_description: string | null; og_title: string | null;
  og_description: string | null; og_image_url: string | null;
};
type PublicProjectImage = { id: string; image_url: string; alt: string | null };

async function fetchPublicRows<T>(table: string, query: Record<string, string>, tag: string): Promise<T[]> {
  const url = new URL(`/rest/v1/${table}`, process.env.NEXT_PUBLIC_SUPABASE_URL!);
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const response = await fetch(url, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
    next: { revalidate: 300, tags: [tag] },
  });
  if (!response.ok) throw new Error(`Public CMS query failed (${table}): ${response.status}`);
  return response.json() as Promise<T[]>;
}

// The anon role is intentional. CMS RLS further restricts reads to published rows whose published_at is due.
export const getPublishedPostList = () => fetchPublicRows<PostListRow>('cms_posts', {
  select: 'title,slug,excerpt,featured_image_url,published_at,cms_categories(name)',
  status: 'eq.published',
  published_at: 'not.is.null',
  order: 'published_at.desc',
}, PUBLIC_POSTS_CACHE_TAG);

export const getPublishedPostSitemapRows = () => fetchPublicRows<PostSitemapRow>('cms_posts', {
  select: 'slug,updated_at',
  status: 'eq.published',
  published_at: 'not.is.null',
}, PUBLIC_POSTS_CACHE_TAG);

export async function getPublishedPostBySlug(slug: string): Promise<PublicPost | null> {
  const rows = await fetchPublicRows<PublicPost>('cms_posts', {
    select: 'title,excerpt,content,featured_image_url,featured_image_alt,published_at,seo_title,meta_description,canonical_url,og_title,og_description,og_image_url',
    slug: `eq.${slug}`,
    status: 'eq.published',
    published_at: 'not.is.null',
    limit: '1',
  }, PUBLIC_POSTS_CACHE_TAG);
  return rows[0] || null;
}

export async function getPublishedProjectBySlug(slug: string): Promise<PublicProject | null> {
  const rows = await fetchPublicRows<PublicProject>('cms_projects', {
    select: 'id,title,slug,kind,location,effect,area_m2,client_name,summary,cover_image_url,cover_image_alt,seo_title,meta_description,og_title,og_description,og_image_url',
    slug: `eq.${slug}`,
    status: 'eq.published',
    published_at: 'not.is.null',
    limit: '1',
  }, PUBLIC_PROJECTS_CACHE_TAG);
  return rows[0] || null;
}

export const getPublishedProjectImages = (projectId: string) => fetchPublicRows<PublicProjectImage>('cms_project_images', {
  select: 'id,image_url,alt',
  project_id: `eq.${projectId}`,
  order: 'sort_order.asc',
}, PUBLIC_PROJECT_IMAGES_CACHE_TAG);
