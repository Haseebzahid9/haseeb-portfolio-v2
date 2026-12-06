import type { NextConfig } from "next";
import { publicCsp, securityHeaders } from "./src/lib/csp";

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
  poweredByHeader: false,
  // Addendum 02 section 1 item 4: bottom-right belongs to the guide launcher, not the Next.js dev badge.
  devIndicators: false,
  // NFR-034. Admin routes get their nonce policy from src/proxy.ts instead, so they are left out here.
  headers: async () => [
    { source: "/:path*", headers: securityHeaders(!isProduction) },
    {
      source: "/:path((?!admin(?:/|$)|api/v1/admin(?:/|$)).*)",
      headers: [
        {
          key: "Content-Security-Policy",
          value: publicCsp({
            supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
            dev: !isProduction,
            https: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
          }),
        },
      ],
    },
  ],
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
