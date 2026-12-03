import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pip (the assistant's character) shows on preview and local builds; on production only with ?pip=1.
  env: {
    NEXT_PUBLIC_PIP_PREVIEW: process.env.VERCEL_ENV === "production" ? "0" : "1",
  },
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
