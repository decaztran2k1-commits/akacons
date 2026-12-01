import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Keep app, admin, and API requests in session refresh. Only bypass public
  // resource URLs and generated public metadata/image routes.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|akacons-website-source/|opengraph-image(?:/|$)|(?!api(?:/|$)|admin(?:/|$)).*\\.(?:avif|bmp|css|eot|gif|html|ico|jpe?g|js|map|mp4|otf|pdf|png|svg|ttf|txt|webm|webp|woff2?|xml)$).*)'],
};
