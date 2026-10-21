import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@gg/ui', '@gg/tokens'],
  compiler: { styledComponents: true },
};

export default nextConfig;
