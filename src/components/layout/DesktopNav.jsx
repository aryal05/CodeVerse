import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Globe, Monitor, Layers, ShoppingBag, PenTool, Hotel, Plane, CalendarDays, MapPin, Newspaper, Building2 } from "lucide-react";
import { WEBSITE_PRICE, money } from "@/lib/quote.mjs";
import styles from "./DesktopNav.module.css";

const menus = {
  "/services": [
    ["Web development", "Company and booking websites", "/services/web-development", Globe],
    ["Management systems", "Records, billing and reports", "/services/business-management", Layers],
    ["POS systems", "Inventory and checkout", "/services/pos-systems", Monitor],
    ["E-commerce", "Catalogues and online sales", "/services/ecommerce", ShoppingBag],
    ["UI/UX design", "Interfaces and prototypes", "/services/ui-ux-design", PenTool],
  ],
  "/pricing": [
    ["Website", "Bookings and payments", "/quote?service=web-development&addons=booking,payments", CalendarDays],
    ["Travel agency", "Website and tour management", "/quote?service=business-management&specialty=travel-agency&website=1", Plane],
    ["Hotel", "Website and room management", "/quote?service=business-management&specialty=hotel&website=1", Hotel],
  ],
  "/about": [
    ["The studio", "Get to know CodeVerse", "/about", Building2],
    ["Insights", "Read the latest articles", "/blog", Newspaper],
    ["Visit us", "Bogati Marg, Kathmandu", "/contact#studio", MapPin],
  ],
};

export default function DesktopNav({ links, pathname }) {
  const [open, setOpen] = useState(null);
  const root = useRef(null);
  const timeout = useRef(null);
  const close = () => setOpen(null);
  useEffect(() => {
    const escape = e => {
      if (e.key !== "Escape") return;
      if (root.current?.contains(document.activeElement)) {
        root.current.querySelector('[aria-expanded="true"]')?.focus();
      }
      close();
    };
    document.addEventListener("keydown", escape);
    const outside = e => { if (!root.current?.contains(e.target)) close(); };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", close, {passive:true});
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("keydown", escape);
      clearTimeout(timeout.current);
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", close);
      window.removeEventListener("resize", close);
    };
  }, []);
  return (
    <nav ref={root} className="site-nav__links" aria-label="Main navigation"
      onMouseEnter={() => clearTimeout(timeout.current)}
      onMouseLeave={() => { timeout.current = setTimeout(close, 160); }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}
      >
      {links.map(({href,label}) => {
        const active = pathname === href || pathname.startsWith(href + "/");
        const menu = menus[href];
        const expanded = open === href;
        return <div key={href} className={styles.item}
          onPointerEnter={e => { if (e.pointerType === "mouse") setOpen(menu ? href : null); }}>
          <Link href={href} prefetch={false} aria-current={active ? "page" : undefined} className={active ? "active" : ""} onClick={close}>{label}</Link>
          {menu && <button aria-expanded={expanded} type="button" aria-label={label + " menu"}
            onClick={e => setOpen(expanded && e.nativeEvent.pointerType !== "mouse" ? null : href)}><ChevronDown size={14} /></button>}
          {expanded && <div className={styles.bridge} onClick={close}>
            <div className={styles.panel}>
              <div className={styles.head}>
                <strong>{label}</strong>
                <Link href={href}>View {label.toLowerCase()} <ArrowUpRight size={15}/></Link>
              </div>
              <div className={styles.grid}>
                {menu.map(([title, detail, url, Icon]) => (
                  <Link key={url} href={url} prefetch={false}>
                    <Icon size={21} aria-hidden="true" />
                    <span>{title}<small>{detail}</small></span>
                  </Link>
                ))}
              </div>
              <Link className={styles.start} href="/quote">
                <span>Get a quote <ArrowUpRight size={17}/></span>
                Websites from {money(WEBSITE_PRICE)}
              </Link>
            </div>
          </div>}
        </div>;
      })}
    </nav>
  );
}
