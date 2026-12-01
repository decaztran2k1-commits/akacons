import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublishedProjectBySlug, getPublishedProjectImages } from '@/lib/cms/public-data';
import { PublicSite } from '@/components/public-site';

export const revalidate = 300;

export function generateStaticParams(): Array<{ slug: string }> { return []; }

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const project = await getPublishedProjectBySlug(params.slug); if (!project) return {};
  const title = project.seo_title || project.title; const description = project.meta_description || project.summary; const image = project.og_image_url || project.cover_image_url || '/opengraph-image'; const url = `/du-an/${project.slug}`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: 'website', url, title: project.og_title || title, description: project.og_description || description, images: [{ url: image, alt: project.cover_image_alt || project.title }] }, twitter: { card: 'summary_large_image', title, description, images: [image] } };
}

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const project = await getPublishedProjectBySlug(params.slug); if (!project) notFound();
  const images = await getPublishedProjectImages(project.id);
  return <PublicSite><div className="public-project"><header style={project.cover_image_url ? { backgroundImage: `linear-gradient(90deg, rgba(8,24,43,.86), rgba(8,24,43,.4)), url(${project.cover_image_url})` } : undefined}><p>{project.kind || 'AKACONS · DỰ ÁN'}</p><h1>{project.title}</h1><p>{project.summary}</p></header><section><dl>{project.location && <div><dt>Địa điểm</dt><dd>{project.location}</dd></div>}{project.effect && <div><dt>Hiệu ứng sơn</dt><dd>{project.effect}</dd></div>}{project.area_m2 && <div><dt>Diện tích sơn hiệu ứng</dt><dd>{project.area_m2}</dd></div>}{project.client_name && <div><dt>Thông tin</dt><dd>{project.client_name}</dd></div>}</dl>{images.length > 0 && <div className="public-project-gallery"><p>HÌNH ẢNH CÔNG TRÌNH</p><h2>Thư viện ảnh dự án</h2><div>{images.map(image => <img key={image.id} src={image.image_url} alt={image.alt || project.title} loading="lazy" />)}</div></div>}</section></div></PublicSite>;
}
