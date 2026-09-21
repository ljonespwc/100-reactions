"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Crowd from "./crowd";
import PaymentReturn from "./payment-return";
import { useAccount } from "./account";

const navigation = [["/", "Play"], ["/gallery", "Gallery"], ["/leaderboard", "Leaderboard"], ["/about", "About"]]
  .filter(([href]) => href !== "/gallery" || process.env.NODE_ENV === "development");

function SiteNavigation({ pathname }: { pathname: string }) {
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); }
    };
    const desktop = window.matchMedia("(min-width: 761px)");
    const resize = (event: MediaQueryListEvent) => { if (event.matches) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    desktop.addEventListener("change", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", resize);
    };
  }, [open]);
  return <div ref={container} className="navigation-wrap">
    <button ref={toggle} className="navigation-toggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(value => !value)}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d={open ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"} /></svg>
    </button>
    <nav id="main-navigation" className="site-nav" data-open={open} aria-label="Main navigation">{navigation.map(([href, label]) => <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={pathname === href ? "page" : undefined}>{label}</Link>)}{account.enabled && <button className="account-nav" onClick={() => { if (open) toggle.current?.focus(); setOpen(false); account.open(); }}>{account.user ? "Account" : "Sign in"}</button>}</nav>
  </div>;
}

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
      <SiteNavigation key={pathname} pathname={pathname} />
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
      <div className="footer-author">
        <span>© Lance Jones 2026</span>
        <nav className="footer-social" aria-label="Lance’s social profiles">
          <a href="https://x.com/RealLanceJones" target="_blank" rel="noopener noreferrer" aria-label="Lance Jones on X (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="currentColor"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932zm-1.29 19.49h2.039L6.487 3.24H4.3z" /></svg>
          </a>
          <a href="https://www.linkedin.com/in/lance-jones-marketer/" target="_blank" rel="noopener noreferrer" aria-label="Lance Jones on LinkedIn (opens in a new tab)">
            <svg viewBox="0 0 24 24" width="23" height="23" aria-hidden="true" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z" /></svg>
          </a>
        </nav>
      </div>
      <nav className="footer-credits" aria-label="Inspiration and technology">
        <a href="https://levels.io/" target="_blank" rel="noopener noreferrer">Inspired by Pieter Levels</a>
        <a href="https://typesafe.ai/" target="_blank" rel="noopener noreferrer">Powered by Jev</a>
      </nav>
    </footer>
  </main>;
}
