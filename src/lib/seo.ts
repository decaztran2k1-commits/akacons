import type { Metadata } from 'next';

const siteUrl = 'https://www.akacons.vn';
const defaultImage = `${siteUrl}/opengraph-image`;

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const url = `${siteUrl}${path}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'vi_VN', url, siteName: 'AKACONS', title, description, images: [{ url: defaultImage, width: 1200, height: 630, alt: 'AKACONS – Sơn hiệu ứng thủ công' }] },
    twitter: { card: 'summary_large_image', title, description, images: [defaultImage] },
  };
}
