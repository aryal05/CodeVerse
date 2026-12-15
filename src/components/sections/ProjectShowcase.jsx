"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Menu } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";

export default function ProjectShowcase({ projects = [] }) {
  const items = projects.filter((project) => project.image && project.slug);
  const [index, setIndex] = useState(0);
  const touchStart = useRef(null);
  const swiped = useRef(false);
  if (!items.length) return null;
  const active = index % items.length;
  const selected = items[active];
  const move = (step) => setIndex((current) => (current + step + items.length) % items.length);
  const positions = items.map((project, itemIndex) => {
    let offset = (itemIndex - active + items.length) % items.length;
    if (offset > items.length / 2) offset -= items.length;
    return { project, itemIndex, offset };
  });

  return (
    <section className="project-showcase" aria-labelledby="project-showcase-title">
      <div className="container-custom">
        <motion.div className="project-showcase__heading" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .6 }}>
          <div><p className="studio-eyebrow">Selected projects</p><h2 id="project-showcase-title">Our work. A closer look.</h2><p>Explore the websites and digital experiences we build.</p></div>
          <Link href="/portfolio" className="studio-button studio-button--secondary">View all projects <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .8, ease: [.22, 1, .36, 1] }} className="project-showcase__carousel" role="region" aria-roledescription="carousel" aria-label="Project previews" tabIndex={0}
          onKeyDown={(event) => { if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); move(event.key === "ArrowRight" ? 1 : -1); } }}
          onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; swiped.current = false; }}
          onTouchEnd={(event) => { if (touchStart.current !== null) { const distance = event.changedTouches[0].clientX - touchStart.current; if (Math.abs(distance) > 45) { swiped.current = true; move(distance < 0 ? 1 : -1); } touchStart.current = null; } }}>
          <div className="project-showcase__stage">
            {positions.map(({ project, itemIndex, offset }) => Math.abs(offset) <= 2 && (
              <button key={project.slug} type="button" className="project-phone" data-active={offset === 0} style={{ "--offset": offset, "--distance": Math.abs(offset), zIndex: 5 - Math.abs(offset) }}
                onClick={() => { if (!swiped.current) setIndex(itemIndex); swiped.current = false; }}
                tabIndex={offset === 0 ? 0 : -1} aria-label={`Show ${project.title}`} aria-pressed={offset === 0}>
                <span className="project-phone__hardware" aria-hidden="true"><span>9:41</span><i /><span>•••</span></span>
                <span className="project-phone__screen">
                  <span className="project-phone__brand">{project.title}<span aria-hidden="true">☰</span></span>
                  <span className="project-phone__image"><OptimizedImage src={project.image} alt={`${project.title} project artwork`} fill priority={itemIndex === 0} sizes="300px" className="object-cover object-top" /></span>
                  <span className="project-phone__copy"><small>{project.category || "Digital experience"}</small><strong>{project.title}</strong><span>{project.description}</span></span>
                  <span className="project-phone__signature">Designed & built by CodeVerse</span>
                </span>
                <span className="project-phone__home" aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="project-showcase__caption" aria-live="polite" aria-atomic="true"><p>{selected.category || "Digital experience"}</p><h3>{selected.title}</h3><Link href={`/portfolio/${selected.slug}`}>Explore project <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
          {items.length > 1 && <div className="project-showcase__controls">
            <button type="button" onClick={() => move(-1)} aria-label="Previous project"><ArrowLeft size={20} /></button>
            <span className="project-showcase__count">{String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
            <button type="button" onClick={() => move(1)} aria-label="Next project"><ArrowRight size={20} /></button>
          </div>}
        </motion.div>
      </div>
    </section>
  );
}
