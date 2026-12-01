import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireApiAdmin } from '@/lib/auth/authorization';
import { isSameOrigin } from '@/lib/security/request';
import { revalidatePublishedProjectImages } from '@/lib/cms/public-revalidation';

const text = (value: unknown, limit = 500) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

async function permittedProject(id: string) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return { error: NextResponse.json({ error: auth.message }, { status: auth.status }) };
  const { data, error } = await createClient().from('cms_projects').select('id,slug,status').eq('id', id).maybeSingle();
  return error || !data ? { error: NextResponse.json({ error: error?.message || 'Không tìm thấy dự án.' }, { status: 404 }) } : { client: createClient(), project: data };
}

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const permitted = await permittedProject(params.id); if ('error' in permitted) return permitted.error;
  const { data, error } = await permitted.client.from('cms_project_images').select('id,image_url,storage_path,alt,sort_order,created_at').eq('project_id', params.id).order('sort_order').order('created_at');
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ images: data || [] });
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const permitted = await permittedProject(params.id); if ('error' in permitted) return permitted.error;
  const body = await request.json().catch(() => null); const images = Array.isArray(body?.images) ? body.images : [];
  if (!images.length || images.length > 100) return NextResponse.json({ error: 'Vui lòng chọn từ 1 đến 100 ảnh.' }, { status: 400 });
  const { data: last } = await permitted.client.from('cms_project_images').select('sort_order').eq('project_id', params.id).order('sort_order', { ascending: false }).limit(1).maybeSingle();
  const rows: Array<{ project_id: string; image_url: string; storage_path: string; alt: string; sort_order: number }> = images.map((image: unknown, index: number) => { const item = image as Record<string, unknown>; return { project_id: params.id, image_url: text(item?.imageUrl, 2000), storage_path: text(item?.storagePath, 800), alt: text(item?.alt, 300), sort_order: (last?.sort_order || 0) + index + 1 }; });
  if (rows.some(row => !row.image_url || !row.storage_path)) return NextResponse.json({ error: 'Dữ liệu ảnh không hợp lệ.' }, { status: 400 });
  const { data, error } = await permitted.client.from('cms_project_images').insert(rows).select('id,image_url,storage_path,alt,sort_order,created_at');
  if (!error && permitted.project.status === 'published') revalidatePublishedProjectImages(permitted.project.slug);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ images: data }, { status: 201 });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const permitted = await permittedProject(params.id); if ('error' in permitted) return permitted.error;
  const body = await request.json().catch(() => null); const id = text(body?.id, 80);
  if (!id) return NextResponse.json({ error: 'Thiếu mã ảnh.' }, { status: 400 });
  const patch: { alt?: string; sort_order?: number } = {};
  if (typeof body?.alt === 'string') patch.alt = text(body.alt, 300);
  if (Number.isInteger(body?.sortOrder) && body.sortOrder >= 0) patch.sort_order = body.sortOrder;
  const { data, error } = await permitted.client.from('cms_project_images').update(patch).eq('id', id).eq('project_id', params.id).select('id,image_url,storage_path,alt,sort_order,created_at').single();
  if (!error && permitted.project.status === 'published') revalidatePublishedProjectImages(permitted.project.slug);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ image: data });
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  if (!isSameOrigin(request)) return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  const permitted = await permittedProject(params.id); if ('error' in permitted) return permitted.error;
  const imageId = request.nextUrl.searchParams.get('imageId') || ''; const { data: image, error: findError } = await permitted.client.from('cms_project_images').select('id,storage_path').eq('id', imageId).eq('project_id', params.id).maybeSingle();
  if (findError || !image) return NextResponse.json({ error: findError?.message || 'Không tìm thấy ảnh.' }, { status: 404 });
  const { error } = await permitted.client.from('cms_project_images').delete().eq('id', image.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (image.storage_path) await permitted.client.storage.from('project-assets').remove([image.storage_path]);
  if (permitted.project.status === 'published') revalidatePublishedProjectImages(permitted.project.slug);
  return NextResponse.json({ ok: true });
}
