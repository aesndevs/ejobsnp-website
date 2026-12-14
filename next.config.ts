import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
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