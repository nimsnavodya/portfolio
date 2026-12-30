import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85, 95],
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1672, 1920, 2048, 2560, 3344, 3840],
    minimumCacheTTL: 2678400,
  },
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
