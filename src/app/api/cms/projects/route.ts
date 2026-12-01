import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireApiAdmin } from '@/lib/auth/authorization';
import { isSameOrigin } from '@/lib/security/request';
import { revalidateAllPublicProjects, revalidatePublishedProject } from '@/lib/cms/public-revalidation';

const slugify = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
const text = (value: unknown, limit = 5000) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

export async function GET() {
  const { data, error } = await createClient().from('cms_projects').select('id,title,slug,status,kind,location,effect,area_m2,client_name,summary,cover_image_url,og_image_url,updated_at').order('sort_order').order('updated_at', { ascending: false });
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ projects: data || [] });
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const auth = await requireApiAdmin(); if (!auth.ok) return NextResponse.json({ error: auth.message }, { status: auth.status });
  const body = await request.json().catch(() => null); const title = text(body?.title, 160); const slug = slugify(title);
  if (!title || !slug) return NextResponse.json({ error: 'Vui lòng nhập tên dự án hợp lệ.' }, { status: 400 });
  const status = ['draft', 'published', 'archived'].includes(body?.status) ? body.status : 'draft'; const coverImageUrl = text(body?.coverImageUrl, 2_000_000); const ogImageUrl = text(body?.ogImageUrl, 2_000_000);
  const { data, error } = await createClient().from('cms_projects').insert({ title, slug, kind: text(body?.kind, 160), location: text(body?.location, 160), effect: text(body?.effect, 160), area_m2: text(body?.areaM2, 80), client_name: text(body?.clientName, 160), summary: text(body?.summary, 320), cover_image_url: coverImageUrl, og_image_url: ogImageUrl || coverImageUrl, status, published_at: status === 'published' ? new Date().toISOString() : null, seo_title: title, meta_description: text(body?.summary, 320), og_title: title, og_description: text(body?.summary, 320) }).select('id,title,slug,status').single();
  if (!error && status === 'published') revalidatePublishedProject([data?.slug || slug]);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ project: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const auth = await requireApiAdmin(); if (!auth.ok) return NextResponse.json({ error: auth.message }, { status: auth.status });
  const body = await request.json().catch(() => null); const id = text(body?.id, 80); const title = text(body?.title, 160); const slug = slugify(title);
  if (!id || !title || !slug) return NextResponse.json({ error: 'Vui lòng nhập tên dự án hợp lệ.' }, { status: 400 });
  const status = ['draft', 'published', 'archived'].includes(body?.status) ? body.status : 'draft';
  const coverImageUrl = text(body?.coverImageUrl, 2_000_000); const ogImageUrl = text(body?.ogImageUrl, 2_000_000);
  const { data: current, error: findError } = await createClient().from('cms_projects').select('slug,status,published_at,cover_image_url,og_image_url').eq('id', id).maybeSingle();
  if (findError || !current) return NextResponse.json({ error: findError?.message || 'Không tìm thấy dự án.' }, { status: 404 });
  const publishedAt = status === 'published' ? current.published_at || new Date().toISOString() : null;
  const { data, error } = await createClient().from('cms_projects').update({ title, slug, kind: text(body?.kind, 160), location: text(body?.location, 160), effect: text(body?.effect, 160), area_m2: text(body?.areaM2, 80), client_name: text(body?.clientName, 160), summary: text(body?.summary, 320), cover_image_url: coverImageUrl || current.cover_image_url, og_image_url: ogImageUrl || current.og_image_url || coverImageUrl || current.cover_image_url, status, published_at: publishedAt, seo_title: title, meta_description: text(body?.summary, 320), og_title: title, og_description: text(body?.summary, 320) }).eq('id', id).select('id,title,slug,status').single();
  if (!error && (current.status === 'published' || status === 'published')) revalidatePublishedProject([current.slug, data?.slug || slug]);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ project: data });
}

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 }); const auth = await requireApiAdmin(); if (!auth.ok) return NextResponse.json({ error: auth.message }, { status: auth.status });
  const id = request.nextUrl.searchParams.get('id'); if (!id) return NextResponse.json({ error: 'Thiếu mã dự án.' }, { status: 400 });
  const supabase = createClient();
  const { data: current, error: findError } = await supabase.from('cms_projects').select('slug,status').eq('id', id).maybeSingle();
  const { error } = await supabase.from('cms_projects').delete().eq('id', id);
  if (!error && current?.status === 'published') revalidatePublishedProject([current.slug]);
  else if (!error && findError) revalidateAllPublicProjects();
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}
