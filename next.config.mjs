/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets local preview use an isolated generated cache when another Next
  // process has locked the default `.next` directory on Windows.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  reactStrictMode: true,
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.openai.com" },
      ],
    }];
  },
  async redirects() {
    return [
      // The visual site's source folder is an implementation detail. Keep
      // shared/bookmarked hash URLs on the canonical domain root instead.
      { source: '/akacons-website-source', destination: '/', permanent: true },
      { source: '/akacons-website-source/', destination: '/', permanent: true },
      { source: '/akacons-website-source/index.html', destination: '/', permanent: true },
      { source: '/studio', destination: '/ai', permanent: true },
      { source: '/pricing', destination: '/bao-gia', permanent: true },
      { source: '/quotes', destination: '/bao-gia', permanent: true },
      { source: '/customers', destination: '/', permanent: true },
      { source: '/projects', destination: '/', permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // The project-detail files keep their original relative asset paths.
        // When exposed at /du-an/:slug, those paths resolve from the public
        // URL instead of their folder under /public, so map them explicitly.
        // The homepage HTML also references its images relative to `/`, so
        // route those image URLs to the matching public source assets first.
        { source: '/assets/img/:path*', destination: '/akacons-website-source/assets/img/:path*' },
        { source: '/assets/:path*', destination: '/project-reference/assets/:path*' },
        { source: '/img/:path*', destination: '/project-reference/img/:path*' },
        // Serve the public visual site directly at the canonical homepage.
        // Keeping it out of an iframe prevents cross-origin/canonical-domain
        // policies from blocking its styles and scripts.
        { source: '/', destination: '/akacons-website-source/index.html' },
        { source: '/ve-chung-toi', destination: '/akacons-website-source/index.html' },
        { source: '/dich-vu', destination: '/akacons-website-source/index.html' },
        { source: '/du-an', destination: '/akacons-website-source/index.html' },
        // Static .html links remain available as an archive. The canonical
        // /du-an/:slug route is rendered by Next.js from CMS data.
        { source: '/du-an/:slug.html', destination: '/project-reference/du-an/:slug.html' },
        { source: '/quy-trinh', destination: '/akacons-website-source/index.html' },
        { source: '/kien-thuc', destination: '/akacons-website-source/index.html' },
        { source: '/du-lieu', destination: '/akacons-website-source/index.html' },
        { source: '/tuyen-dung', destination: '/akacons-website-source/index.html' },
        { source: '/surface-studio', destination: '/akacons-website-source/index.html' },
      ],
    };
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

export default nextConfig;
