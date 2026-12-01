'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Save } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type Settings = { title: string; description: string; ogTitle: string; ogDescription: string; favicon: string; ogImage: string };
const emptySettings: Settings = { title: 'AKACONS | Sơn hiệu ứng thủ công', description: 'AKACONS thi công sơn hiệu ứng thủ công cho không gian sống và các dự án kiến trúc.', ogTitle: 'AKACONS | Sơn hiệu ứng thủ công', ogDescription: 'Kiến tạo giá trị trên từng bề mặt.', favicon: '', ogImage: '' };
type ImageKind = 'favicon' | 'ogImage';

async function toWebp(file: File, kind: ImageKind, maxBytes = 34_000) {
  const image = await createImageBitmap(file), canvas = document.createElement('canvas');
  const target = kind === 'favicon' ? { width: 256, height: 256, fit: 'contain' as const } : { width: 1200, height: 630, fit: 'cover' as const };
  let scale = 1, quality = 0.82;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    canvas.width = Math.max(1, Math.round(target.width * scale)); canvas.height = Math.max(1, Math.round(target.height * scale));
    const context = canvas.getContext('2d'); if (!context) throw new Error('Trình duyệt không thể xử lý ảnh.');
    context.clearRect(0, 0, canvas.width, canvas.height);
    const ratio = target.fit === 'cover' ? Math.max(canvas.width / image.width, canvas.height / image.height) : Math.min(canvas.width / image.width, canvas.height / image.height);
    const width = image.width * ratio, height = image.height * ratio;
    context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    const result = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (result && result.size <= maxBytes) return result;
    if (quality > 0.58) quality -= 0.08; else scale = Math.max(0.4, scale * 0.78);
  }
  throw new Error('Ảnh không thể nén đủ nhỏ để lưu.');
}

export function WebsiteSettings() {
  const [settings, setSettings] = useState<Settings>(emptySettings); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false); const [message, setMessage] = useState('');
  const faviconInput = useRef<HTMLInputElement>(null), ogInput = useRef<HTMLInputElement>(null);
  useEffect(() => { fetch('/api/site-content', { cache: 'no-store' }).then((response) => response.json()).then(({ content }) => setSettings({ title: content.site_title || emptySettings.title, description: content.site_description || emptySettings.description, ogTitle: content.site_og_title || content.site_title || emptySettings.ogTitle, ogDescription: content.site_og_description || content.site_description || emptySettings.ogDescription, favicon: content.site_favicon || '', ogImage: content.site_og_image || '' })).catch(() => setMessage('Không thể tải thiết lập hiện tại.')).finally(() => setLoading(false)); }, []);
  const change = (key: keyof Settings, value: string) => setSettings((current) => ({ ...current, [key]: value }));
  const upload = async (key: ImageKind, file?: File) => {
    if (!file) return; setMessage('Đang chuyển ảnh sang WebP và tải lên…');
    try {
      const image = await toWebp(file, key), path = `settings/${key}-${crypto.randomUUID()}.webp`, supabase = createClient();
      const { error } = await supabase.storage.from('website-assets').upload(path, image, { contentType: 'image/webp', cacheControl: '31536000', upsert: false }); if (error) throw error;
      const { data } = supabase.storage.from('website-assets').getPublicUrl(path); change(key, data.publicUrl);
      setMessage(key === 'favicon' ? 'Favicon đã được tải lên và chuẩn hoá 256×256.' : 'Ảnh OG đã được tải lên và chuẩn hoá tỷ lệ 1200×630.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Không thể xử lý ảnh.'); }
  };
  const save = async () => {
    setSaving(true); setMessage('');
    try {
      const content = { site_title: settings.title.trim(), site_description: settings.description.trim(), site_og_title: settings.ogTitle.trim(), site_og_description: settings.ogDescription.trim(), ...(settings.favicon ? { site_favicon: settings.favicon } : {}), ...(settings.ogImage ? { site_og_image: settings.ogImage } : {}) };
      const response = await fetch('/api/site-content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content }) }), result = await response.json(); if (!response.ok) throw new Error(result.error || 'Không thể lưu thiết lập.'); setMessage('Đã lưu thiết lập website.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Không thể lưu thiết lập.'); } finally { setSaving(false); }
  };
  if (loading) return <p className="cms-settings-loading">Đang tải thiết lập…</p>;
  return <section className="cms-settings"><div className="cms-settings-grid"><label>Tên website<input value={settings.title} maxLength={120} onChange={(event) => change('title', event.target.value)} /></label><label>Mô tả website<textarea value={settings.description} maxLength={320} rows={4} onChange={(event) => change('description', event.target.value)} /></label><label>Tiêu đề khi chia sẻ (OG)<input value={settings.ogTitle} maxLength={120} onChange={(event) => change('ogTitle', event.target.value)} /></label><label>Mô tả khi chia sẻ (OG)<textarea value={settings.ogDescription} maxLength={320} rows={4} onChange={(event) => change('ogDescription', event.target.value)} /></label></div><div className="cms-settings-images"><article><h2>Favicon</h2><p>Ảnh được chuẩn hoá WebP 256×256 và lưu ở Storage.</p>{settings.favicon ? <img className="cms-favicon-preview" src={settings.favicon} alt="Xem trước favicon" /> : <div className="cms-image-placeholder cms-favicon-preview">Chưa có favicon tùy chỉnh</div>}<input ref={faviconInput} type="file" accept="image/*" hidden onChange={(event) => { upload('favicon', event.target.files?.[0]); event.currentTarget.value = ''; }} /><button type="button" onClick={() => faviconInput.current?.click()}><ImagePlus size={16} /> Tải favicon</button></article><article><h2>Ảnh chia sẻ mạng xã hội</h2><p>Ảnh được chuẩn hoá WebP tỷ lệ 1200×630 và lưu ở Storage.</p>{settings.ogImage ? <img className="cms-og-preview" src={settings.ogImage} alt="Xem trước ảnh OG" /> : <div className="cms-image-placeholder cms-og-placeholder">Chưa có ảnh OG tùy chỉnh</div>}<input ref={ogInput} type="file" accept="image/*" hidden onChange={(event) => { upload('ogImage', event.target.files?.[0]); event.currentTarget.value = ''; }} /><button type="button" onClick={() => ogInput.current?.click()}><ImagePlus size={16} /> Tải ảnh OG</button></article></div><button className="cms-settings-save" type="button" onClick={save} disabled={saving || !settings.title || !settings.description}><Save size={16} />{saving ? 'Đang lưu…' : 'Lưu thiết lập'}</button>{message && <p className="cms-settings-message">{message}</p>}</section>;
}
