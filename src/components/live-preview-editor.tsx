'use client';

import { ImagePlus, Laptop, Monitor, RefreshCw, Send, Smartphone, Tablet } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Device = 'desktop' | 'tablet' | 'mobile';
type Selection = { key: string; value: string; fieldType: 'text' | 'image'; label?: string; href?: string; supportsBackgroundBlur?: boolean; blur?: number; opacity?: number; position?: string; zoom?: number } | null;
const previewPages = [
  { label: 'Trang chủ', anchor: 'trang-chu' },
  { label: 'Về chúng tôi', anchor: 've-chung-toi' },
  { label: 'Dịch vụ', anchor: 'dich-vu' },
  { label: 'Dự án', anchor: 'du-an' },
  { label: 'Quy trình', anchor: 'quy-trinh' },
  { label: 'Kiến thức', anchor: 'kien-thuc' },
  { label: 'Dữ liệu', anchor: 'du-lieu' },
  { label: 'Tuyển dụng', anchor: 'tuyen-dung' },
  { label: 'Liên hệ', anchor: 'lien-he' },
] as const;
const deviceViewport: Record<Device, { width: number; height: number }> = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 820, height: 960 },
  mobile: { width: 390, height: 844 },
};

export default function LivePreviewEditor() {
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const [selection, setSelection] = useState<Selection>(null);
  const [pageAnchor, setPageAnchor] = useState<(typeof previewPages)[number]['anchor']>(previewPages[0].anchor);
  const [device, setDevice] = useState<Device>('desktop');
  const [nonce, setNonce] = useState(0);
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [publishing, setPublishing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [publishMessage, setPublishMessage] = useState('');
  const [stageWidth, setStageWidth] = useState(0);
  const viewport = deviceViewport[device];
  const scale = stageWidth ? Math.min(1, (stageWidth - 2) / viewport.width) : 1;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || !event.data) return;
      if (event.data.type === 'akacons-builder-ready') setReady(true);
      if (event.data.type === 'akacons-builder-select') {
        setSelection({ key: String(event.data.key), value: String(event.data.value || ''), fieldType: event.data.fieldType === 'image' ? 'image' : 'text', label: typeof event.data.label === 'string' ? event.data.label : undefined, href: typeof event.data.href === 'string' ? event.data.href : undefined, supportsBackgroundBlur: event.data.supportsBackgroundBlur === true, blur: Number(event.data.blur) || 0, opacity: Number(event.data.opacity) || 0, position: typeof event.data.position === 'string' ? event.data.position : '50% 50%', zoom: Number(event.data.zoom) || 1 });
      }
      if (event.data.type === 'akacons-builder-transform') {
        const key = String(event.data.key || '');
        if (!key) return;
        const position = typeof event.data.position === 'string' ? event.data.position : undefined;
        const zoom = Number(event.data.zoom);
        setSelection((current) => current?.key === key ? { ...current, ...(position ? { position } : {}), ...(Number.isFinite(zoom) ? { zoom } : {}) } : current);
        setDraft((current) => ({ ...current, ...(position ? { [`${key}__position`]: position } : {}), ...(Number.isFinite(zoom) ? { [`${key}__zoom`]: String(zoom) } : {}) }));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setStageWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function update(value: string) {
    if (!selection) return;
    setSelection({ ...selection, value });
    setDraft((current) => ({ ...current, [selection.key]: value }));
    frame.current?.contentWindow?.postMessage({ type: 'akacons-builder-update', key: selection.key, value }, window.location.origin);
  }

  function updateHref(value: string) {
    if (!selection) return;
    const previousHref = selection.href || '';
    const href = previousHref.startsWith('tel:') ? `tel:${value.replace(/^tel:/i, '').trim()}`
      : previousHref.startsWith('mailto:') ? `mailto:${value.replace(/^mailto:/i, '').trim()}`
      : value.trim();
    setSelection({ ...selection, href });
    setDraft((current) => ({ ...current, [`${selection.key}__href`]: href }));
    frame.current?.contentWindow?.postMessage({ type: 'akacons-builder-update', key: selection.key, href }, window.location.origin);
  }

  function updateBackgroundBlur(value: number) {
    if (!selection) return;
    setSelection({ ...selection, blur: value });
    setDraft((current) => ({ ...current, [`${selection.key}__blur`]: String(value) }));
    frame.current?.contentWindow?.postMessage({ type: 'akacons-builder-update', key: `${selection.key}__blur`, value: String(value) }, window.location.origin);
  }

  function updateBackgroundOpacity(value: number) {
    if (!selection) return;
    setSelection({ ...selection, opacity: value });
    setDraft((current) => ({ ...current, [`${selection.key}__opacity`]: String(value) }));
    frame.current?.contentWindow?.postMessage({ type: 'akacons-builder-update', key: `${selection.key}__opacity`, value: String(value) }, window.location.origin);
  }

  function updateImageTransform(kind: 'position' | 'zoom', value: string | number) {
    if (!selection || selection.fieldType !== 'image') return;
    const next = kind === 'position' ? { position: String(value) } : { zoom: Number(value) };
    setSelection({ ...selection, ...next });
    setDraft((current) => ({ ...current, [`${selection.key}__${kind}`]: String(value) }));
    frame.current?.contentWindow?.postMessage({ type: 'akacons-builder-update', key: selection.key, [kind]: value }, window.location.origin);
  }

  function linkInput(selection: NonNullable<Selection>) {
    const href = selection.href || '';
    if (href.startsWith('tel:')) return { label: 'Số điện thoại', value: href.slice(4), type: 'tel' } as const;
    if (href.startsWith('mailto:')) return { label: 'Email', value: href.slice(7), type: 'email' } as const;
    return { label: 'Liên kết', value: href, type: 'url' } as const;
  }

  async function upload(file?: File) {
    if (!file || uploading) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Vui lòng chọn một tệp ảnh hợp lệ.');
      return;
    }
    setUploading(true);
    setUploadError('');
    try {
      const image = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      const maxFileBytes = 320_000;
      let longestEdge = Math.min(2200, Math.max(image.width, image.height));
      let quality = 0.9;
      let encoded: Blob | null = null;

      // Convert every local upload to WebP and fit the CMS storage limit.
      for (let attempt = 0; attempt < 12; attempt += 1) {
        const ratio = Math.min(1, longestEdge / Math.max(image.width, image.height));
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Không thể xử lý ảnh trên trình duyệt này.');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        encoded = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
        if (encoded && encoded.size <= maxFileBytes) break;
        if (quality > 0.72) quality -= 0.05;
        else longestEdge = Math.max(640, Math.round(longestEdge * 0.85));
      }
      if (!encoded || encoded.size > maxFileBytes) throw new Error('Ảnh này không thể nén đủ nhỏ. Vui lòng dùng ảnh có ít chi tiết hơn.');
      const name = selection?.key.replace(/[^a-zA-Z0-9_-]/g, '-') || 'image';
      const path = `live/${name}/${crypto.randomUUID()}.webp`;
      const supabase = createClient();
      const { error } = await supabase.storage.from('website-assets').upload(path, encoded, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from('website-assets').getPublicUrl(path);
      update(data.publicUrl);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Không thể chuyển ảnh sang WebP.');
    } finally {
      setUploading(false);
    }
  }

  function selectPage(anchor: (typeof previewPages)[number]['anchor']) {
    setPageAnchor(anchor);
    setSelection(null);
    setReady(false);
    setNonce((value) => value + 1);
  }

  async function publish() {
    setPublishing(true);
    setPublishMessage('');
    try {
      const response = await fetch('/api/site-content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: draft }) });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error || 'Không thể xuất bản website.');
      setPublishMessage('Đã xuất bản website.');
    } catch (error) {
      setPublishMessage(error instanceof Error ? error.message : 'Không thể xuất bản website.');
    } finally {
      setPublishing(false);
    }
  }

  return (
    <main className="live-editor">
      <aside className="live-editor-panel">
        <p className="live-editor-kicker">Website AKACONS</p>
        <h1>Live preview</h1>
        <p className="live-editor-help">Bấm trực tiếp vào chữ hoặc ảnh trong website để chọn và chỉnh sửa ngay.</p>
        <Link href="/admin/cms" className="live-editor-cms-link">← Quay lại Website CMS</Link>
        <div className="live-editor-status"><i className={ready ? 'is-ready' : ''} />{ready ? 'Preview đã sẵn sàng' : 'Đang tải preview...'}</div>
        <label className="live-editor-page-picker">Trang đang chỉnh sửa
          <select value={pageAnchor} onChange={(event) => selectPage(event.target.value as (typeof previewPages)[number]['anchor'])}>
            {previewPages.map((page) => <option key={page.anchor} value={page.anchor}>{page.label}</option>)}
          </select>
        </label>
        {selection ? (
          <section className="live-editor-fields">
            {selection.fieldType === 'image' && selection.supportsBackgroundBlur && <label>Độ mờ nền: {selection.blur || 0}px<input type="range" min="0" max="24" step="1" value={selection.blur || 0} onChange={(event) => updateBackgroundBlur(Number(event.target.value))} /></label>}
            {selection.fieldType === 'image' && selection.supportsBackgroundBlur && <label>Độ phủ nền: {selection.opacity || 0}%<input type="range" min="0" max="90" step="1" value={selection.opacity || 0} onChange={(event) => updateBackgroundOpacity(Number(event.target.value))} /></label>}
            <p>{selection.label || (selection.fieldType === 'image' ? 'Hình ảnh đang chọn' : 'Nội dung đang chọn')}</p>
            {selection.href !== undefined && <label>{linkInput(selection).label}<input type={linkInput(selection).type} value={linkInput(selection).value} onChange={(event) => updateHref(event.target.value)} placeholder={linkInput(selection).type === 'url' ? 'https://...' : undefined} /></label>}
            {selection.fieldType === 'image' ? <>
              <div className="live-editor-image" style={{ backgroundImage: `url(${selection.value})` }} />
              <p className="live-editor-image-help">Kéo trực tiếp ảnh trong preview hoặc dùng các thanh bên dưới để chỉnh góc nhìn.</p>
              <label>Thu phóng: {Math.round((selection.zoom || 1) * 100)}%<input type="range" min="1" max="2" step="0.01" value={selection.zoom || 1} onChange={(event) => updateImageTransform('zoom', Number(event.target.value))} /></label>
              <label>Vị trí ngang<input type="range" min="0" max="100" step="1" value={Number((selection.position || '50%').match(/-?\d+(?:\.\d+)?/)?.[0]) || 50} onChange={(event) => updateImageTransform('position', `${event.target.value}% ${(selection.position || '50% 50%').trim().split(/\s+/)[1] || '50%'}`)} /></label>
              <label>Vị trí dọc<input type="range" min="0" max="100" step="1" value={Number((selection.position || '50% 50%').match(/(?:\s)(-?\d+(?:\.\d+)?)%/)?.[1]) || 50} onChange={(event) => updateImageTransform('position', `${(selection.position || '50% 50%').trim().split(/\s+/)[0] || '50%'} ${event.target.value}%`)} /></label>
              <input ref={imageInput} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden onChange={(event) => { upload(event.target.files?.[0]); event.currentTarget.value = ''; }} />
              {uploading && <p className="live-editor-upload-status">Đang chuyển ảnh sang WebP…</p>}
              {uploadError && <p className="live-editor-upload-error" role="alert">{uploadError}</p>}
              <button type="button" onClick={() => imageInput.current?.click()}><ImagePlus size={16} /> Tải ảnh mới</button>
              <label>Hoặc dán URL ảnh<input value={selection.value} onChange={(event) => update(event.target.value)} /></label>
            </> : <label>Văn bản<textarea value={selection.value} onChange={(event) => update(event.target.value)} rows={7} /></label>}
          </section>
        ) : <div className="live-editor-empty">Chưa chọn nội dung nào.</div>}
        <p className="live-editor-note">Các thay đổi đang được lưu làm bản nháp trên trình duyệt này.</p>
        <button type="button" className="live-editor-publish" onClick={publish} disabled={publishing || !Object.keys(draft).length}><Send size={16} />{publishing ? 'Đang xuất bản...' : 'Xuất bản website'}</button>
        {publishMessage && <p className={`live-editor-publish-message ${publishMessage.startsWith('Đã') ? 'success' : 'error'}`}>{publishMessage}</p>}
      </aside>
      <section className="live-editor-stage" ref={stage}>
        <header><div><Monitor size={18} /><strong>Live preview thật</strong></div><div className="live-editor-devices">{([['desktop', Laptop], ['tablet', Tablet], ['mobile', Smartphone]] as const).map(([name, Icon]) => <button key={name} type="button" className={device === name ? 'on' : ''} onClick={() => setDevice(name)} title={name}><Icon size={17} /></button>)}</div><button type="button" className="live-editor-refresh" onClick={() => { setReady(false); setNonce((value) => value + 1); }} title="Tải lại preview"><RefreshCw size={17} /></button></header>
        <div className="live-editor-frame-wrap" style={{ width: viewport.width * scale, height: viewport.height * scale }}><iframe ref={frame} key={`${pageAnchor}-${nonce}`} src={`/akacons-website-source/index.html?builder=1&v=${nonce}#${pageAnchor}`} title="AKACONS live preview" style={{ width: viewport.width, height: viewport.height, transform: `scale(${scale})` }} /></div>
      </section>
    </main>
  );
}
