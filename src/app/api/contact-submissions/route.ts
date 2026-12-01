import { NextRequest } from 'next/server';
import { requireApiAdmin } from '@/lib/auth/authorization';
import { createClient } from '@/lib/supabase/server';
import { contactSubmissionSchema } from '@/lib/validation/contact';
import { hasAcceptableJsonBody, isRateLimited, isSameOrigin, noStoreJson } from '@/lib/security/request';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return noStoreJson({ error: 'Nguồn gửi không hợp lệ.' }, { status: 403 });
  if (!hasAcceptableJsonBody(request, 8_000)) return noStoreJson({ error: 'Dữ liệu gửi quá lớn.' }, { status: 413 });
  if (isRateLimited(request, 'contact-submission', 5, 10 * 60_000)) return noStoreJson({ error: 'Bạn đã gửi quá nhiều lần. Vui lòng thử lại sau.' }, { status: 429 });
  const parsed = contactSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return noStoreJson({ error: parsed.error.issues[0]?.message || 'Thông tin chưa hợp lệ.' }, { status: 400 });
  if (parsed.data.website) return noStoreJson({ ok: true }, { status: 201 });
  const { name, phone, project, message } = parsed.data;
  const { error } = await createClient().from('contact_submissions').insert({ name, phone, project: project || null, message: message || null });
  if (error) { console.error('Contact submission failed', error); return noStoreJson({ error: 'Chưa thể gửi yêu cầu. Vui lòng thử lại.' }, { status: 500 }); }
  return noStoreJson({ ok: true }, { status: 201 });
}

export async function GET() {
  const authorization = await requireApiAdmin();
  if (!authorization.ok) return noStoreJson({ error: authorization.message }, { status: authorization.status });
  const { data, error } = await createClient().from('contact_submissions').select('id,name,phone,project,message,status,created_at,handled_at').order('created_at', { ascending: false }).limit(100);
  if (error) return noStoreJson({ error: 'Không thể tải yêu cầu tư vấn.' }, { status: 500 });
  return noStoreJson({ submissions: data || [] });
}

export async function PATCH(request: NextRequest) {
  if (!isSameOrigin(request)) return noStoreJson({ error: 'Nguồn gửi không hợp lệ.' }, { status: 403 });
  const authorization = await requireApiAdmin();
  if (!authorization.ok) return noStoreJson({ error: authorization.message }, { status: authorization.status });
  const body = await request.json().catch(() => null);
  if (typeof body?.id !== 'string' || !['new', 'handled'].includes(body?.status)) return noStoreJson({ error: 'Dữ liệu cập nhật không hợp lệ.' }, { status: 400 });
  const { error } = await createClient().from('contact_submissions').update({ status: body.status, handled_at: body.status === 'handled' ? new Date().toISOString() : null }).eq('id', body.id);
  if (error) return noStoreJson({ error: 'Không thể cập nhật yêu cầu.' }, { status: 500 });
  return noStoreJson({ ok: true });
}
