import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.pollinations.ai",
      },
    ],
  },
  serverExternalPackages: ["@anthropic-ai/sdk"],
};

export default nextConfig;
