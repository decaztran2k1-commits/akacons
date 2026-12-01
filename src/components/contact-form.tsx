'use client';

import { FormEvent, useState } from 'react';
import { ArrowRight } from 'lucide-react';
const initial = { name: '', phone: '', project: '', message: '', website: '' };

export function ContactForm() {
  const [form, setForm] = useState(initial); const [state, setState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle'); const [message, setMessage] = useState('');
  const set = (key: keyof typeof initial, value: string) => setForm(current => ({ ...current, [key]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setState('sending'); setMessage(''); try { const response = await fetch('/api/contact-submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }); const body = await response.json(); if (!response.ok) throw new Error(body.error || 'Chưa thể gửi yêu cầu.'); setForm(initial); setState('success'); setMessage('AKACONS đã nhận yêu cầu. Chúng tôi sẽ liên hệ với bạn sớm.'); } catch (error) { setState('error'); setMessage(error instanceof Error ? error.message : 'Chưa thể gửi yêu cầu.'); } }
  return <form className="contact-form" data-reveal onSubmit={submit}><label>Họ và tên<input name="name" value={form.name} onChange={e => set('name', e.target.value)} required autoComplete="name" /></label><label>Số điện thoại<input name="phone" value={form.phone} onChange={e => set('phone', e.target.value)} type="tel" required autoComplete="tel" /></label><label className="full">Không gian cần tư vấn<input name="project" value={form.project} onChange={e => set('project', e.target.value)} placeholder="Nhà ở, cửa hàng, văn phòng..." /></label><label className="full">Nội dung<textarea name="message" value={form.message} onChange={e => set('message', e.target.value)} placeholder="Chia sẻ diện tích, phong cách hoặc mã màu bạn quan tâm..." /></label><label className="contact-honeypot" aria-hidden="true">Website<input name="website" value={form.website} onChange={e => set('website', e.target.value)} tabIndex={-1} autoComplete="off" /></label><button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Đang gửi...' : <>Gửi yêu cầu tư vấn <ArrowRight size={17} /></>}</button>{message && <p className={`contact-form-message ${state}`} role={state === 'error' ? 'alert' : 'status'}>{message}</p>}</form>;
}
