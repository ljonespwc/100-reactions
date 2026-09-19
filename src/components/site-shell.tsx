"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import Crowd from "./crowd";
import PaymentReturn from "./payment-return";
import { useAccount } from "./account";

const navigation = [["/", "Play"], ["/gallery", "Gallery"], ["/leaderboard", "Leaderboard"], ["/about", "About"]];

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const account = useAccount();
  const active = pathname === "/";
  const [visitedPlay, setVisitedPlay] = useState(active);
  const [retrying, setRetrying] = useState(false);
  // One-way state adjustment: first visit mounts Play; subsequent routes retain its draft.
  if (active && !visitedPlay) setVisitedPlay(true);
  return <main>
    <header className="masthead">
      <Link href="/" className="wordmark"><span aria-hidden="true">✳</span> 100 reactions</Link>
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
      <div className="footer-copy"><span>Same world. Different points of view.</span><span>A fictional crowd, imagined with AI. Not a poll.</span></div>
      <nav className="footer-credits" aria-label="Inspiration and technology">
        <a href="https://levels.io/" target="_blank" rel="noopener noreferrer">Inspired by Pieter Levels</a>
        <a href="https://typesafe.ai/" target="_blank" rel="noopener noreferrer">Powered by Jev · TypeSafe</a>
      </nav>
    </footer>
  </main>;
}
