import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const SITE_KEY = 'akacons-public-site';
const fallback = '/favicon.png?v=20261116';

export async function GET(request: Request) {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from('website_live_content')
      .select('content')
      .eq('site_key', SITE_KEY)
      .maybeSingle();
    const favicon = (data?.content as Record<string, unknown> | null)?.site_favicon;
    if (typeof favicon === 'string' && /^https:\/\/[^\s]+$/i.test(favicon)) {
      return NextResponse.redirect(favicon, 307);
    }
    const match = typeof favicon === 'string' && favicon.match(/^data:([^;,]+);base64,([A-Za-z0-9+/=]+)$/);

    if (!match) return NextResponse.redirect(new URL(fallback, request.url), 307);

    return new NextResponse(Buffer.from(match[2], 'base64'), {
      headers: {
        'Content-Type': match[1],
        // Always validate on navigation so an updated CMS icon is never held
        // behind the browser's long-lived favicon cache.
        'Cache-Control': 'no-store, max-age=0',
      },
    });
  } catch {
    return NextResponse.redirect(new URL(fallback, request.url), 307);
  }
}
