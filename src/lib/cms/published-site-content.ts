import 'server-only';

import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { revalidateTag, unstable_cache } from 'next/cache';

const SITE_KEY = 'akacons-public-site';
const CACHE_TAG = 'akacons-public-site-content';

export type PublishedSiteContent = {
  content: Record<string, unknown>;
  updatedAt: string | null;
};

const readPublishedSiteContent = unstable_cache(
  async (): Promise<PublishedSiteContent> => {
    const supabase = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    );
    const { data, error } = await supabase
      .from('website_live_content')
      .select('content,updated_at')
      .eq('site_key', SITE_KEY)
      .maybeSingle();

    if (error) throw error;

    return {
      content: (data?.content || {}) as Record<string, unknown>,
      updatedAt: data?.updated_at || null,
    };
  },
  ['akacons-public-site-content-v1'],
  { revalidate: 60, tags: [CACHE_TAG] },
);

export function getPublishedSiteContent() {
  return readPublishedSiteContent();
}

export function invalidatePublishedSiteContent() {
  revalidateTag(CACHE_TAG);
}
