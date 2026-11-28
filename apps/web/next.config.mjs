/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@shramsetu/config',
    '@shramsetu/database',
    '@shramsetu/i18n',
    '@shramsetu/shared-types',
    '@shramsetu/validation',
  ],
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:4000/api/:path*',
      },
    ];
  },
};

export default nextConfig;
