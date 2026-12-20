import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Bundle the snippet highlighter without a runtime directory junction on Windows.
  transpilePackages: ["shiki"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
