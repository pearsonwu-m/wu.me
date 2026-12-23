import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    // With this cache on, `pnpm dev` keeps showing old CSS after an edit.
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
