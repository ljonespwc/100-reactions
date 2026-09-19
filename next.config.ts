import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.APP_BACKEND === "supabase" && process.env.NODE_ENV === "development" ? ".next-hosted" : ".next",
};

export default nextConfig;
