import type { NextConfig } from "next";

// The Content Security Policy needs a fresh nonce per request, so it is set in proxy.ts.
const headers = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const config: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75, 90] },
  turbopack: { root: import.meta.dirname },
  outputFileTracingIncludes: { "/*": ["./content/articles/**/*"] }, // read at request time
  headers: async () => [
    { source: "/(.*)", headers },
    // File names carry a version, so browsers can keep them. Use a new name when you change a film.
    { source: "/video/:file(.*-v\\d+\\..*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
};
export default config;
