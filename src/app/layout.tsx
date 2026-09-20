import type { Metadata } from "next";
import "./globals.css";
import SiteShell from "@/components/site-shell";
import AccountProvider from "@/components/account";

export const metadata: Metadata = {
  title: "100 Reactions — One event. A hundred perspectives.",
  description: "Tell a fictional crowd what just happened. Discover who surprises you.",
  robots: { index: process.env.VERCEL_ENV === "production", follow: process.env.VERCEL_ENV === "production" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><link rel="preload" href="/fonts/inter-latin-variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" /></head><body><AccountProvider><SiteShell>{children}</SiteShell></AccountProvider></body></html>;
}
