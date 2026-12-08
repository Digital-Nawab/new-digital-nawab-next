/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  htmlLimitedBots: /.*/,
  serverExternalPackages: ['mysql2', 'bcryptjs'],
  images: {
    formats: ["image/avif", "image/webp"],
    domains: [
      "dashboard.digitalnawab.com",
      "images.unsplash.com",
      "ui.aceternity.com",
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dashboard.digitalnawab.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "ui.aceternity.com",
      },
    ],
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@tabler/icons-react",
      "motion",
      "framer-motion",
    ],
  },
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
          {
            key: "Expires",
            value: "0",
          },
        ],
      },
      {
        source: "/sitemap.xml",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
        ],
      },
      {
        source: "/:path((?!_next|api|favicon|.*\\..*).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          },
          {
            key: "Pragma",
            value: "no-cache",
          },
        ],
      },
      {
        source: "/:all*(svg|jpg|jpeg|png|webp|avif|ico|woff|woff2|otf|ttf)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/package",
        destination: "/packages",
        permanent: true,
      },
      {
        source: "/ecommerce-marketing",
        destination: "/service/ecommerce-marketing",
        permanent: true,
      },
      {
        source: "/mobile-application-development",
        destination: "/service/mobile-application-development",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
