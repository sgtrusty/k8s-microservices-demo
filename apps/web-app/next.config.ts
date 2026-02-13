import type { NextConfig } from 'next';

const isProd = process.env.NODE_ENV === 'production';

const devCSP = `
  default-src 'self'; 
  script-src 'self' 'unsafe-eval' 'unsafe-inline' blob:; 
  worker-src 'self' blob:;
  style-src 'self' 'unsafe-inline'; 
  img-src 'self' data: https://api.dicebear.com https://lh3.googleusercontent.com;
  media-src 'self' data: blob:;
  connect-src 'self' ws: localhost:*;
`
  .replace(/\s{2,}/g, ' ')
  .trim();

const prodCSP = `
  default-src 'self'; 
  script-src 'self' blob:; 
  worker-src 'self' blob:;
  style-src 'self'; 
  img-src 'self' https://api.dicebear.com https://lh3.googleusercontent.com;
  media-src 'self' data: blob:;
  connect-src 'self';
`
  .replace(/\s{2,}/g, ' ')
  .trim();

const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: isProd ? prodCSP : devCSP,
  },
];

const nextConfig: NextConfig = {
  images: {
    minimumCacheTTL: 60,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'api.dicebear.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  reactCompiler: true,
  /** If you have issues with next build in monorepo, uncomment the line below */
  // transpilePackages: ['@sgtrusty/common'],
  /** NOTE(chore-setup): added "standalone" during pnpm + docker + skaffold initialization */
  output: 'standalone',
};

export default nextConfig;
