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
};

export default nextConfig;
