import type { NextConfig } from "next";

// Files named page.dev.tsx are routes only outside production, so /dev/tokens is not in the production build.
const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  pageExtensions: isProduction ? ["tsx", "ts"] : ["tsx", "ts", "dev.tsx"],
  cacheComponents: true,
  // "Work" became "Projects" (FR-112). Permanent redirects answer with 308.
  redirects: async () => [
    { source: "/work", destination: "/projects", permanent: true },
    { source: "/work/:path*", destination: "/projects/:path*", permanent: true },
  ],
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
