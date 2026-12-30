import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  devIndicators: false,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The API route reads the photos of the looks from disk, so they have to ship with it.
  outputFileTracingIncludes: {
    "/api/**": ["./public/looks/**"],
  },
};

export default nextConfig;
