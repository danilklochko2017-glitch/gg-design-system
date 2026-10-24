import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@gg/ui', '@gg/tokens'],
  compiler: { styledComponents: true },
  // Індикатор Next у кутку перекриває панель флоу прототипу.
  devIndicators: false,
};

export default nextConfig;
