import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  distDir: ".next-build",
  experimental: { cpus: 1 },
};

export default nextConfig;
