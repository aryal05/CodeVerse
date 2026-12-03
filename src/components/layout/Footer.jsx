"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

const footerLinks = {
  company: [
    { label: "About us", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  services: [
    { label: "Our services", href: "/services" },
    { label: "Selected work", href: "/portfolio" },
    { label: "Pricing", href: "/pricing" },
  ],
};

const contactItems = [
  {
    icon: Mail,
    label: "Email",
    value: "codeversebuild@gmail.com",
    href: "mailto:codeversebuild@gmail.com",
  },
  {
    icon: Phone,
    label: "Call",
    value: "+977 976-245-4572",
    href: "tel:+9779762454572",
  },
  {
    icon: Phone,
    label: "WhatsApp",
    value: "+977 982-855-6757",
    href: "https://wa.me/9779828556757",
  },
  { icon: MapPin, label: "Studio", value: "Kathmandu, Nepal" },
];

export default function Footer() {
  return (
    <footer className="premium-footer">
      <div className="premium-footer__mesh" aria-hidden="true" />
      <div
        className="premium-footer__orb premium-footer__orb--blue"
        aria-hidden="true"
      />
      <div
        className="premium-footer__orb premium-footer__orb--violet"
        aria-hidden="true"
      />

      <div className="container-custom premium-footer__inner">
        <div className="premium-footer__grid">
          <div className="premium-footer__brand">
            <Link
              href="/"
              className="premium-footer__logo"
              aria-label="CodeVerse home"
            >
              <span className="premium-footer__logo-frame">
                <Image src="/logo_company.png" alt="" width={568} height={439} sizes="72px" />
              </span>
              <span>
                Code<strong>verse</strong>
              </span>
            </Link>
            <p>
              Digital products with sharp strategy, thoughtful design, and
              reliable engineering from Kathmandu to the world.
            </p>
            <span className="premium-footer__status">
              <i aria-hidden="true" /> Replies within one business day
            </span>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <nav
              key={title}
              className="premium-footer__links"
              aria-label={`${title} footer links`}
            >
              <h3>{title}</h3>
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href}>
                      {link.label} <ArrowUpRight aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="premium-footer__contact">
            <h3>Get in touch</h3>
            <div className="premium-footer__contact-list">
              {contactItems.map(({ icon: Icon, label, value, href }) => {
                const content = (
                  <>
                    <span className="premium-footer__contact-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <span>
                      <small>{label}</small>
                      <strong>{value}</strong>
                    </span>
                  </>
                );

                return href ? (
                  <a
                    key={`${label}-${value}`}
                    href={href}
                    className="premium-footer__contact-row"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={`${label}-${value}`}
                    className="premium-footer__contact-row"
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="premium-footer__bottom">
          <p suppressHydrationWarning>
            &copy; {new Date().getFullYear()} CodeVerse. All rights reserved.
          </p>
          <p>Design. Develop. Deliver.</p>
          <Link href="/contact">Start a project</Link>
        </div>
      </div>

    </footer>
  );
}
