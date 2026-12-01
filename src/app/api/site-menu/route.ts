import { NextResponse } from 'next/server';
import { getPublishedSiteContent } from '@/lib/cms/published-site-content';

const keys = ['about', 'services', 'projects', 'process', 'knowledge', 'data', 'careers', 'contact'];
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { content, updatedAt } = await getPublishedSiteContent();
    const visibility = Object.fromEntries(keys.map((key) => [key, content[`menu-${key}__visible`] !== 'false']));
    return NextResponse.json(
      { visibility, updatedAt },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return NextResponse.json(
      { visibility: Object.fromEntries(keys.map((key) => [key, true])) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
