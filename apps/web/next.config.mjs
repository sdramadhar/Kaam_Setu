/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@shramsetu/config',
    '@shramsetu/database',
    '@shramsetu/i18n',
    '@shramsetu/provider-adapters',
    '@shramsetu/shared-types',
    '@shramsetu/validation',
  ],
};

export default nextConfig;
