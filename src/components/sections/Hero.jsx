"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Asterisk, ArrowUpRight, Check, Code2, ExternalLink, Layers3, Palette } from "lucide-react";
import styles from "./Hero.module.css";
import OptimizedImage from "@/components/ui/OptimizedImage";

const capabilities = [
  "Fashion e-commerce",
  "Construction",
  "Enterprise",
  "Retail POS",
  "Admin dashboards",
  "Event platforms",
  "Property management",
  "SaaS dashboards",
  "Web apps",
  "E-commerce",
  "Construction & services",
  "Business websites",
  "Restaurant POS",
];

const HERO_STACK_ORDER = [
  "steel-form",
  "axiom-build-co",
  "clothing-retail",
  "codeversebuild-digital-demo",
  "aaz-events",
  "gymflow",
  "as-tyres",
  "manaslu-furniture",
  "tripster",
];

const HERO_STACK_ALIASES = {
  stillform: "steel-form",
  "steel-form": "steel-form",
};

function heroProjectKey(project) {
  const value = String(project.slug || project.title || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return HERO_STACK_ALIASES[value] || value;
}

function HeroWorkStack({ projects = [] }) {
  const items = projects
    .filter((project) => project.image && project.slug)
    .map((project) => ({ project, key: heroProjectKey(project) }))
    .filter(({ key }) => HERO_STACK_ORDER.includes(key))
    .sort((a, b) => HERO_STACK_ORDER.indexOf(a.key) - HERO_STACK_ORDER.indexOf(b.key))
    .map(({ project }) => project);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const stackRef = useRef(null);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(stack);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (items.length < 2 || paused || !inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [items.length, paused, inView]);

  if (!items.length) {
    return (
      <div className="studio-feature studio-feature--approach">
        <div className="studio-feature__bar"><span>The CodeVerse approach</span><Code2 size={18} aria-hidden="true" /></div>
        <h2>From a clear idea<br />to a considered product.</h2>
        <ul>
          {[{ Icon: Layers3, title: "Define", text: "A shared direction for your product." }, { Icon: Palette, title: "Design", text: "An experience shaped around your users." }, { Icon: Code2, title: "Develop", text: "Thoughtful engineering, ready for launch." }].map(({ Icon, title, text }) => (
            <li key={title}><Icon aria-hidden="true" /><div><strong>{title}</strong><p>{text}</p></div></li>
          ))}
        </ul>
      </div>
    );
  }

  const active = items[activeIndex % items.length];
  const positions = items.map((project, itemIndex) => {
    let offset = (itemIndex - activeIndex + items.length) % items.length;
    if (offset > items.length / 2) offset -= items.length;
    return { project, itemIndex, offset };
  });

  const bringToFront = (itemIndex) => {
    setActiveIndex(itemIndex);
    setPaused(true);
  };

  return (
    <div
      ref={stackRef}
      className={`studio-feature ${styles.stack}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      aria-label="Rotating project previews"
    >
      <div className={styles.stackLayout}>
        <div className={styles.stackStage}>
          {positions.map(({ project, itemIndex, offset }) => {
          const distance = Math.abs(offset);
          if (distance > 2) return null;
          const isActive = offset === 0;
          return (
            <article
              key={project.slug}
              className={styles.stackCard}
              data-active={isActive}
              data-distance={distance}
              data-offset={offset}
              style={{ "--stack-offset": offset, "--stack-distance": distance, zIndex: 10 - distance }}
              onMouseEnter={() => bringToFront(itemIndex)}
              onFocus={() => bringToFront(itemIndex)}
            >
              <Link href={`/portfolio/${project.slug}`} className={styles.stackImageLink} aria-label={`View ${project.title} project`}>
                <OptimizedImage src={project.image} alt={`${project.title} project preview`} fill priority={isActive} sizes="(max-width: 900px) 92vw, 48vw" className={styles.stackImage} />
                <span className={styles.stackShade} aria-hidden="true" />
                <span className={styles.stackIndex}>{String(itemIndex + 1).padStart(2, "0")}</span>
              </Link>
            </article>
          );
          })}
        </div>
        <aside className={styles.stackDetails} aria-live="polite">
          <span className={styles.stackCategory}>{active.category || "Digital experience"}</span>
          <h2>{active.title}</h2>
          <p>{active.description || "A considered digital experience designed and built by CodeVerse."}</p>
          <div className={styles.stackActions}>
            <Link href={`/portfolio/${active.slug}`} className="studio-button studio-button--primary">View project <ArrowUpRight size={17} aria-hidden="true" /></Link>
            {active.link && <a href={active.link} target="_blank" rel="noopener noreferrer" className="studio-button studio-button--secondary">Live website <ExternalLink size={16} aria-hidden="true" /></a>}
          </div>
          <div className={styles.stackMeta}><span>Project {String(activeIndex + 1).padStart(2, "0")}</span><span>{String(items.length).padStart(2, "0")} total</span></div>
        </aside>
      </div>
    </div>
  );
}

export default function Hero({ projects = [] }) {
  const heroRef = useRef(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      const rect = hero.getBoundingClientRect();
      const travel = window.innerHeight * 0.85;
      const progress = Math.min(1, Math.max(0, -rect.top / travel));
      hero.style.setProperty("--hero-scroll-progress", progress.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={heroRef} className="studio-hero" aria-labelledby="studio-hero-title">
      <div className="studio-hero__grid-lights" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="container-custom studio-hero__layout">
        <div className="studio-hero__opening">
          <div className="studio-hero__topline">
            <span><i aria-hidden="true" /> CodeVerse Build</span>
            <span>Digital products / Kathmandu, Nepal</span>
          </div>
          <div className="studio-hero__copy">
            <p className="studio-eyebrow">Independent digital product studio</p>
            <h1 id="studio-hero-title">We build the <span>digital edge</span> your business needs.</h1>
            <p className="studio-hero__description">Strategy, design, and engineering for ambitious teams ready to turn a good idea into something people remember.</p>
            <div className="studio-actions">
              <Link href="/contact" className="studio-button studio-button--primary">Start a conversation <ArrowUpRight size={17} aria-hidden="true" /></Link>
              <Link href="/portfolio" className="studio-button studio-button--secondary">See our work <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
            <div className="studio-hero__proof">
              <span><Check size={15} aria-hidden="true" /> Strategy to launch</span>
              <span><Check size={15} aria-hidden="true" /> Built for growth</span>
              <span><Check size={15} aria-hidden="true" /> Human-led delivery</span>
            </div>
          </div>
        </div>
        <HeroWorkStack projects={projects} />
      </div>
      <div className={styles.marquee} aria-label="Our capabilities">
        <div className={styles.track}>
          {[0, 1].map(group => (
            <ul key={group} className={styles.group} aria-hidden={group === 1}>
              {capabilities.map((item) => (
                <li key={`${group}-${item}`} className={styles.item}>
                  <span className={styles.badge}><span className={styles.badgeDot} aria-hidden="true" />{item}</span>
                  <Asterisk size={16} aria-hidden="true" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
