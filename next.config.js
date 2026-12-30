/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  // Keep production tracing scoped to this app when a parent directory also has a lockfile.
  outputFileTracingRoot: __dirname,
  outputFileTracingIncludes: { "/quote/pdf": ["./public/logo_company.png"] },
  // Keep Turbopack, Webpack previews, and production manifests separate.
  // Concurrent previews must also set a unique NEXT_DIST_DIR.
  distDir:
    process.env.NEXT_DIST_DIR ||
    (process.env.NODE_ENV === "development"
      ? process.env.TURBOPACK
        ? ".next-dev-turbopack"
        : ".next-dev-webpack"
      : ".next"),

  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
    formats: ["image/webp"],
    minimumCacheTTL: 2592000,
    qualities: [75],
  },

  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.codeversebuild.com" }],
        destination: "https://codeversebuild.com/:path*",
        permanent: true,
      },
      // Browsers auto-request favicon.ico - redirect to our SVG icon
      {
        source: "/favicon.ico",
        destination: "/icon.svg",
        permanent: false,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,DELETE,PATCH,POST,PUT",
          },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization",
          },
        ],
      },
      {
        // Cache the SVG icon
        source: "/icon.svg",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/logo_company.png",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/opengraph-image",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      // Development chunk URLs can stay the same across edits. Caching them
      // as immutable lets old client components hydrate new server markup.
      // Leave dev headers to Next.js; only fingerprinted production assets
      // should receive the long-lived cache policy.
      ...(process.env.NODE_ENV === "production"
        ? [{
            source: "/_next/static/:path*",
            headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
          }]
        : []),
    ];
  },
};

module.exports = nextConfig;
