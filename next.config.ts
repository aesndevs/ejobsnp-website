import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  trailingSlash: true,
  experimental: {
    // Keep pages the admin has just viewed for 30 seconds, so going back to one is instant.
    // Saving, deleting or archiving anything clears this, so changes always show straight away.
    staleTimes: { dynamic: 30 },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // No other site may show these pages inside a frame (stops clickjacking on the dashboard)
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // The original site linked to /about/ in one place and /about-us/ in another
      { source: "/about", destination: "/about-us/", permanent: true },
      // WordPress archive URLs: the blog page has its own category filter and pagination
      { source: "/blog/page/:page", destination: "/blog/", permanent: true },
      { source: "/category/:slug", destination: "/blog/", permanent: true },
    ];
  },
};

export default nextConfig;