import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/leaderboard": ["./public/emoji-preview/*.png", "./public/fonts/inter-share-*.ttf"],
    "/api/shares": ["./public/emoji-preview/*.png", "./public/fonts/inter-share-*.ttf"],
    "/s/*/image": ["./public/emoji-preview/*.png", "./public/fonts/inter-share-*.ttf"],
  },
  distDir: process.env.APP_BACKEND === "supabase" && process.env.NODE_ENV === "development" ? ".next-hosted" : ".next",
};

export default nextConfig;
