import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@app/shared"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
