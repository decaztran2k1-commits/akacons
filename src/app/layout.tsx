import type { Metadata } from 'next';
import './globals.css';

const organizationSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'HomeAndConstructionBusiness', '@id': 'https://www.akacons.vn/#organization', name: 'AKACONS', url: 'https://www.akacons.vn/', logo: 'https://www.akacons.vn/akacons-website-source/assets/img/logo.png', email: 'lienhe@akacons.vn', telephone: '+84568712712', address: { '@type': 'PostalAddress', streetAddress: '18BT1-X2, KĐT Bắc Linh Đàm, P. Định Công', addressLocality: 'Hà Nội', addressCountry: 'VN' }, areaServed: { '@type': 'Country', name: 'Việt Nam' }, sameAs: ['https://www.facebook.com/akaconssonhieu', 'https://zalo.me/0568712712'] },
    { '@type': 'WebSite', '@id': 'https://www.akacons.vn/#website', url: 'https://www.akacons.vn/', name: 'AKACONS', inLanguage: 'vi-VN', publisher: { '@id': 'https://www.akacons.vn/#organization' } },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.akacons.vn'),
  icons: { icon: '/api/favicon', shortcut: '/api/favicon', apple: '/api/favicon' },
  title: { default: 'AKACONS | Sơn hiệu ứng thủ công', template: '%s | AKACONS' },
  description: 'AKACONS thi công sơn hiệu ứng thủ công cho không gian sống và các dự án kiến trúc.',
  openGraph: { type: 'website', locale: 'vi_VN', siteName: 'AKACONS', images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'AKACONS – Sơn hiệu ứng thủ công' }] },
  twitter: { card: 'summary_large_image', images: ['/opengraph-image'] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
