import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The photography pages list their photo folders while the site builds, which makes
  // the bundler pack every file in public/ into their server functions (over Vercel's
  // size limit). The pages are generated at build time and the photos are served as
  // static files, so the functions never need them.
  outputFileTracingExcludes: {
    "/photography": ["./public/**/*"],
    "/photography/**": ["./public/**/*"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "freight.cargo.site",
      },
    ],
  },
};

export default nextConfig;
