import type { NextConfig } from "next";
const local = process.env.MEMORA_MODE === "local";
const config: NextConfig = {
  env: { NEXT_PUBLIC_MEMORA_MODE: local ? "local" : "cloud" },
  ...(local ? { output: "standalone" as const, distDir: ".next-local" } : {}),
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
          },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};
export default config;
