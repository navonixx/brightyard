import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // PGlite (local embedded Postgres) ships WASM files; keep it out of the bundle.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Dev only: the admin is opened from the LAN IP (e.g. http://192.168.0.93:3000). Without this,
  // Next 16 blocks /_next JS for that origin, the page never hydrates and buttons do nothing.
  allowedDevOrigins: ["192.168.0.93", "192.168.*.*"],
  // Baseline security headers for every route. (No CSP yet: the pages rely on small inline scripts.)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      // Only the Tailwind entry needs this loader. Next handles scoped CSS modules.
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
