"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Layers3, Palette, Pause, Play } from "lucide-react";
import OptimizedImage from "@/components/ui/OptimizedImage";
import styles from "./Hero.module.css";

function projectDomain(project) {
  try { return new URL(project.link).hostname; } catch { return project.title; }
}

function ProjectPreview({ projects }) {
  // Follow the admin-managed order instead of maintaining a fixed project list.
  const items = projects.filter((project) => project.image && project.slug).slice(0, 3);
  const [selectedSlug, setSelectedSlug] = useState(null);
  const active = items.find((project) => project.slug === selectedSlug) || items[0];
  const browserRef = useRef(null);
  const pickerRefs = useRef([]);
  const frameRef = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const resetTilt = () => {
    cancelAnimationFrame(frameRef.current);
    browserRef.current?.style.setProperty("--tilt-x", "0deg");
    browserRef.current?.style.setProperty("--tilt-y", "0deg");
  };

  const handlePointerMove = (event) => {
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      browserRef.current?.style.setProperty("--tilt-x", `${(-y * 3).toFixed(2)}deg`);
      browserRef.current?.style.setProperty("--tilt-y", `${(x * 3).toFixed(2)}deg`);
    });
  };

  const handlePickerKey = (event, index) => {
    let next;
    if (event.key === "ArrowRight") next = (index + 1) % items.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault();
    setSelectedSlug(items[next].slug);
    pickerRefs.current[next]?.focus();
  };

  if (!active) {
    return (
      <div className={styles.approach}>
        <span className={styles.kicker}>From idea to launch</span>
        <h2>A clear process.<br />A considered product.</h2>
        {[{ Icon: Layers3, title: "Define", text: "A shared direction for your product." },
          { Icon: Palette, title: "Design", text: "An experience shaped around your users." },
          { Icon: Code2, title: "Develop", text: "Thoughtful engineering, ready for launch." }].map(({ Icon, title, text }) => (
          <div className={styles.approachStep} key={title}>
            <Icon size={22} aria-hidden="true" />
            <div><h3>{title}</h3><p>{text}</p></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={styles.showcase}>
      <div className={styles.workStage}>
        <div className={styles.showcaseHeading}><span><span className={styles.statusDot} /> Selected work</span><span>Designed & built by CodeVerse</span></div>
        <div className={styles.projectCanvas}>
      <div className={styles.browser} ref={browserRef} onPointerMove={handlePointerMove} onPointerLeave={resetTilt} onPointerCancel={resetTilt} onBlur={resetTilt}>
        <div className={styles.browserBar} aria-hidden="true">
          <span className={styles.browserDots}><i /><i /><i /></span>
          <span>{projectDomain(active)}</span><span className={styles.browserMark}>CV</span>
        </div>
        <Link href={`/portfolio/${active.slug}`} className={styles.preview} aria-label={`View ${active.title} case study`}>
          {items.map((project, index) => (
            <span key={project.slug} className={styles.previewSlide} data-active={active.slug === project.slug} aria-hidden={active.slug !== project.slug}>
              <OptimizedImage src={project.image} alt={`${project.title} website designed by CodeVerse`} fill priority={index === 0} fadeIn={false} sizes="(max-width: 600px) calc(92vw - 48px), (max-width: 800px) 425px, (max-width: 1100px) 38vw, 470px" className={styles.previewImage} />
            </span>
          ))}
          <span className={styles.previewHint}><ArrowUpRight size={24} aria-hidden="true" /></span>
        </Link>
      </div>
        </div>
          <div className={styles.projectInfo} aria-live="polite" aria-atomic="true">
            <p>{active.category || "Digital experience"}</p>
            <h2>{active.title}</h2>
            <Link href={`/portfolio/${active.slug}`} className={styles.projectLink} aria-label={`Explore project: ${active.title}`}><span>Explore project</span><ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <div className={styles.projectPicker} role="group" aria-label="Choose a project preview">
            {items.map((project, index) => (
              <button key={project.slug} ref={(element) => { pickerRefs.current[index] = element; }} type="button" aria-pressed={active.slug === project.slug} onClick={() => setSelectedSlug(project.slug)} onKeyDown={(event) => handlePickerKey(event, index)}>
                <span className={styles.pickerNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span>{project.title}</span><ArrowUpRight size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
      </div>
    </div>
  );
}

export default function Hero({ projects = [] }) {
  const recentProjects = projects.filter((project) => project.slug && project.client).slice(0, 3);
  const [motionPaused, setMotionPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const sceneRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    if (sceneRef.current) observer.observe(sceneRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.layout}>
        <div className={styles.topline}><p className={styles.kicker}><span aria-hidden="true" /> Your digital product partner</p><span className={styles.origin}>Kathmandu, Nepal / Built for everywhere</span></div>
        <div className={styles.mainGrid}>
        <div className={styles.intro}>
          <div className={styles.copy}><h1 id="hero-title"><span className={styles.headlineFirst}>Your ambition.<span className={styles.headingArrow} aria-hidden="true"><ArrowUpRight /></span></span><span>Our engineering<span className={styles.period}>.</span></span></h1></div>
          <div className={styles.brief}>
          <p className={styles.description}>We turn your next big idea into websites, apps, and software your business can build on.</p>
          <div className={styles.actions}>
            <Link href="/contact" className={styles.primary}>Start a project <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <Link href="/portfolio" className={styles.secondary}>Explore our work <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          </div>
          <ul className={styles.capabilities} aria-label="Our approach"><li>Strategy</li><li>Design</li><li>Engineering</li></ul>
        </div>
        <div ref={sceneRef} className={styles.orbitScene} data-paused={motionPaused || !inView}>
          <div className={styles.orbitArtwork} aria-hidden="true">
            <div className={styles.orbitTrack} />
            <div className={styles.orbitFineLine} />
            {[{ Icon: Layers3, label: "Strategy", angle: -34 }, { Icon: Palette, label: "Design", angle: 0 }, { Icon: Code2, label: "Engineering", angle: 34 }].map(({ Icon, label, angle }, index) => (
              <div key={label} className={styles.orbitItem} style={{ "--start-angle": `${angle}deg`, "--counter-angle": `${-angle}deg`, "--orbit-delay": `${index * -6}s` }}>
                <span className={styles.orbitTile} data-accent={index === 1}><Icon strokeWidth={1.5} /><span>{label}</span></span>
              </div>
            ))}
          </div>
          <ProjectPreview projects={projects} />
          <button type="button" className={styles.motionToggle} aria-label={motionPaused ? "Play decorative orbit animation" : "Pause decorative orbit animation"} aria-pressed={motionPaused} onClick={() => setMotionPaused((paused) => !paused)}>
            {motionPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
          </button>
        </div>
        </div>
      </div>
      <div className={styles.serviceRail} aria-label={recentProjects.length ? "Recent project clients" : "Our expertise"}>
        <span>{recentProjects.length ? "Built with CodeVerse" : "Strategy to launch"}</span>
        <ul>{recentProjects.length ? recentProjects.map((project) => <li key={project.slug}><Link href={`/portfolio/${project.slug}`}>{project.client}</Link></li>) : <><li>Websites</li><li>Web applications</li><li>Business systems</li></>}</ul>
        <Link href={recentProjects.length ? "/portfolio" : "/services"}>{recentProjects.length ? "View all work" : "Explore our expertise"}</Link>
      </div>
    </section>
  );
}
