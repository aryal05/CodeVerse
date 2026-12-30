"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { advanceHeaderScroll, createHeaderScrollState } from "@/lib/header-scroll.mjs";
import {
  Briefcase,
  Building2,
  Home,
  Layers3,
  FileText,
  PhoneCall,
  Menu,
  X,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

function RupeeIcon() {
  return <span className="nav-rupee" aria-hidden="true">Rs</span>;
}

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/about", label: "About", icon: Building2 },
  { href: "/services", label: "Services", icon: Layers3 },
  { href: "/portfolio", label: "Work", icon: Briefcase },
  { href: "/pricing", label: "Pricing", icon: RupeeIcon },
  { href: "/contact", label: "Contact", icon: PhoneCall },
];

const mobileLinks = [
  ...links.filter(({ href }) => href === "/" || href === "/services"),
  { href: "/quote", label: "Quote", icon: FileText },
  ...links.filter(({ href }) => href === "/pricing"),
];

const subscribeToScroll = (callback) => {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
};
const getScrollSnapshot = () => window.scrollY > 24;
const getServerScrollSnapshot = () => false;

const isCurrentRoute = (pathname, href) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

export default function Navbar() {
  const pathname = usePathname();
  const headerRef = useRef(null);
  const drawer = useRef(null);
  const closeMenu = () => drawer.current?.close();
  const menuButton = (
    <button type="button" className="site-menu-trigger" aria-haspopup="dialog"
      aria-controls="site-menu" onClick={() => drawer.current.showModal()}>
      <Menu size={21} aria-hidden="true" />
      Menu
    </button>
  );
  const [hidden, setHidden] = useState(false);
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    getScrollSnapshot,
    getServerScrollSnapshot,
  );

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1025px)");
    desktop.addEventListener("change", closeMenu);
    return () => desktop.removeEventListener("change", closeMenu);
  }, []);

  useEffect(() => {
    drawer.current?.close();
    let state = createHeaderScrollState(window.scrollY);
    let frame = 0;
    setHidden(false);

    const update = () => {
      frame = 0;
      const next = advanceHeaderScroll(
        state,
        window.scrollY,
        document.documentElement.scrollHeight - window.innerHeight,
        headerRef.current?.querySelector(":focus-visible") != null,
      );
      if (next.hidden !== state.hidden) setHidden(next.hidden);
      state = next;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <>
      <header ref={headerRef} className={`site-nav${scrolled ? " site-nav--scrolled" : ""}${hidden ? " site-nav--hidden" : ""}`}>
        <div className="container-custom site-nav__inner">
          <Link href="/" className="brand-mark" aria-label="CodeVerse home">
            <span className="brand-logo-frame">
              <Image
                src="/logo_company.png"
                alt="CodeVerse — Design, Develop, Deliver"
                width={568}
                height={439}
                priority
                sizes="(max-width: 767px) 138px, 156px"
              />
            </span>
          </Link>

          <nav className="site-nav__links" aria-label="Main navigation">
            {links.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={isCurrentRoute(pathname, href) ? "page" : undefined} className={isCurrentRoute(pathname, href) ? "active" : ""}>
                {label}
              </Link>
            ))}
          </nav>

          <div className="site-nav__actions">
            <Link href="/quote" className="nav-cta" aria-current={pathname === "/quote" ? "page" : undefined}>
              <FileText size={17} aria-hidden="true" /> Get a quote
            </Link>
            {pathname === "/quote" && menuButton}
            <a href="tel:+9779828556757" className="mobile-call-button" aria-label="Call CodeVerse at 9828556757">
              <span className="mobile-call-button__ring" aria-hidden="true" />
              <PhoneCall aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {pathname !== "/quote" && <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {mobileLinks.map(({ href, label, icon: Icon }) => {
          const active = isCurrentRoute(pathname, href);
          return (
            <Link key={href} href={href} className={href === "/quote" ? "mobile-quote-link" : active ? "active" : ""} aria-current={active ? "page" : undefined}>
              <span className="mobile-bottom-nav__icon"><Icon aria-hidden="true" /></span>
              <span>{label}</span>
            </Link>
          );
        })}
        {menuButton}
      </nav>}

      <dialog ref={drawer} id="site-menu" aria-label="Site menu"
        onClick={(event) => { if (event.target === event.currentTarget) closeMenu(); }}>
        <div className="site-menu-panel">
          <div className="site-menu-head">
            <span role="img" aria-label="CodeVerse" />
            <button type="button" onClick={closeMenu} aria-label="Close menu"><X size={20} /></button>
          </div>
          <nav aria-label="All pages">
            {links.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} onClick={closeMenu}
                aria-current={isCurrentRoute(pathname, href) ? "page" : undefined}>
                <Icon size={19} aria-hidden="true" />{label}<ChevronRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </nav>
          <Link className="site-menu-quote" href="/quote" onClick={closeMenu}>
            <FileText size={20} aria-hidden="true" />
            {pathname === "/quote" ? "Back to quote" : "Get a quote"}
            <ArrowUpRight size={19} aria-hidden="true" />
          </Link>
          <a className="site-menu-phone" href="tel:+9779828556757">
            <PhoneCall size={16} aria-hidden="true" /> +977 9828556757
          </a>
        </div>
      </dialog>
    </>
  );
}
