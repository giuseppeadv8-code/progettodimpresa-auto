import type { NextConfig } from "next";

const remotePatterns: NonNullable<NonNullable<NextConfig["images"]>["remotePatterns"]> = [];
if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
  const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
  remotePatterns.push({
    protocol: url.protocol.replace(":", "") as "http" | "https",
    hostname: url.hostname,
    port: url.port,
    pathname: "/storage/v1/object/public/foto-auto/**",
  });
}

const nextConfig: NextConfig = {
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
  images: {
    // Le foto arrivano già in WebP ridotto; Next le serve in AVIF/WebP alla misura giusta.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [390, 640, 828, 1080, 1440, 1920],
    imageSizes: [96, 160, 256, 384],
    qualities: [70, 80],
    remotePatterns,
  },
  poweredByHeader: false,
  // Solo in sviluppo: aprire il sito dal telefono sulla stessa rete Wi-Fi (es. http://192.168.1.20:3000).
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  // PDF e anteprime leggono font e simbolo dal disco: vanno inclusi nel deploy su Vercel.
  outputFileTracingIncludes: {
    "/auto/*": ["./assets/fonts/**", "./public/brand/**", "./public/demo/**"],
  },
  serverExternalPackages: ["@react-pdf/renderer"],
};

export default nextConfig;
