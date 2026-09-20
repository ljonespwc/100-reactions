"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import Crowd from "./crowd";
import PaymentReturn from "./payment-return";
import { useAccount } from "./account";

const navigation = [["/", "Play"], ["/gallery", "Gallery"], ["/leaderboard", "Leaderboard"], ["/about", "About"]]
  .filter(([href]) => href !== "/gallery" || process.env.NODE_ENV === "development");

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const account = useAccount();
  const active = pathname === "/";
  const [visitedPlay, setVisitedPlay] = useState(active);
  const [retrying, setRetrying] = useState(false);
  // One-way state adjustment: first visit mounts Play; subsequent routes retain its draft.
  if (active && !visitedPlay) setVisitedPlay(true);
  return <main className={active ? "play-page" : undefined}>
    <header className="masthead">
      <Link href="/" className="wordmark"><Image src="/icon.svg" alt="" width={44} height={44} /><span className="wordmark-copy"><span>100 Reactions</span><span className="wordmark-tagline">Say something. Rile everyone up.</span></span></Link>
      <nav className="site-nav" aria-label="Main navigation">{navigation.map(([href, label]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}{account.enabled && <button className="account-nav" onClick={account.open}>{account.user ? "Account" : "Sign in"}</button>}</nav>
    </header>
    {account.loadError && <div className="payment-notice" role="alert">
      <p>{account.loadError}</p>
      <button disabled={retrying} onClick={() => {
        setRetrying(true);
        void account.refresh().catch(() => {}).finally(() => setRetrying(false));
      }}>{retrying ? "Checking account…" : "Retry account check"}</button>
    </div>}
    <PaymentReturn />
    {/* Keep Play mounted across routes so an unfinished draft and crowd survive. */}
    {visitedPlay && <div hidden={!active}><Crowd key={account.epoch} active={active} /></div>}
    {children}
    <footer>
      <nav className="footer-credits" aria-label="Inspiration and technology">
        <a href="https://levels.io/" target="_blank" rel="noopener noreferrer">Inspired by Pieter Levels</a>
        <a href="https://typesafe.ai/" target="_blank" rel="noopener noreferrer">Powered by Jev</a>
      </nav>
    </footer>
  </main>;
}
