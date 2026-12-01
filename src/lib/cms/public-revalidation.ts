import { revalidatePath, revalidateTag } from 'next/cache';
import { PUBLIC_POSTS_CACHE_TAG, PUBLIC_PROJECT_IMAGES_CACHE_TAG, PUBLIC_PROJECTS_CACHE_TAG } from '@/lib/cms/public-cache-tags';

function invalidatePublicPostData() {
  revalidateTag(PUBLIC_POSTS_CACHE_TAG);
}

function invalidatePublicProjectData() {
  revalidateTag(PUBLIC_PROJECTS_CACHE_TAG);
  revalidateTag(PUBLIC_PROJECT_IMAGES_CACHE_TAG);
}

export function revalidatePublishedArticle(slug: string) {
  invalidatePublicPostData();
  revalidatePath('/tin-tuc');
  revalidatePath(`/tin-tuc/${slug}`);
}

export function revalidateArticleSlugChange(previousSlug: string | null | undefined, nextSlug: string) {
  invalidatePublicPostData();
  revalidatePath('/tin-tuc');
  if (previousSlug) revalidatePath(`/tin-tuc/${previousSlug}`);
  revalidatePath(`/tin-tuc/${nextSlug}`);
}

export function revalidateRemovedArticle(slug: string) {
  invalidatePublicPostData();
  revalidatePath('/tin-tuc');
  revalidatePath(`/tin-tuc/${slug}`);
}

export function revalidateAllPublicArticles() {
  invalidatePublicPostData();
  revalidatePath('/tin-tuc');
  revalidatePath('/tin-tuc/[slug]', 'page');
}

export function revalidatePublishedProject(slugs: Array<string | null | undefined>) {
  invalidatePublicProjectData();
  for (const slug of new Set(slugs.filter((value): value is string => Boolean(value)))) {
    revalidatePath(`/du-an/${slug}`);
  }
}

export function revalidateAllPublicProjects() {
  invalidatePublicProjectData();
  revalidatePath('/du-an/[slug]', 'page');
}

export function revalidatePublishedProjectImages(slug: string) {
  revalidateTag(PUBLIC_PROJECT_IMAGES_CACHE_TAG);
  revalidatePath(`/du-an/${slug}`);
}
