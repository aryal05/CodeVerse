"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

const footerLinks = {
  explore: [
    { label: "Our work", href: "/portfolio" },
    { label: "Services", href: "/services" },
    { label: "Pricing", href: "/pricing" },
  ],
  services: [
    { label: "Web development", href: "/services/web-development" },
    { label: "E-commerce", href: "/services/ecommerce" },
    { label: "UI/UX design", href: "/services/ui-ux-design" },
  ],
  company: [
    { label: "About CodeVerse", href: "/about" },
    { label: "Start a project", href: "/contact" },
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
    <footer id="site-footer" className="premium-footer">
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
        <section className="premium-footer__cta" aria-labelledby="footer-cta-title">
          <div>
            <span className="premium-footer__eyebrow"><Check aria-hidden="true" /> Have a project in mind?</span>
            <h2 id="footer-cta-title">Let&apos;s make the next version of your business unmistakable.</h2>
            <p>Tell us what you&apos;re building. We&apos;ll bring the right strategy, design, and engineering to move it forward.</p>
          </div>
          <Link href="/contact" className="premium-footer__cta-button">Start a conversation <ArrowUpRight aria-hidden="true" /></Link>
        </section>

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
                Codeverse <strong>Build</strong>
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

        <div className="premium-footer__wordmark" aria-hidden="true">
          <span>CODEVERSE</span><strong>BUILD</strong>
        </div>

        <div className="premium-footer__bottom">
          <p suppressHydrationWarning>
            &copy; {new Date().getFullYear()} CodeVerse. All rights reserved.
          </p>
          <p>Built with intention in Kathmandu</p>
          <Link href="/contact">Start a project <ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>

    </footer>
  );
}
