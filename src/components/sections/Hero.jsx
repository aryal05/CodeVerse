"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Code2, Layers3, Palette, Pause, Play } from "lucide-react";
import styles from "./Hero.module.css";

const capabilities = [
  { Icon: Layers3, label: "Strategy", angle: -30 },
  { Icon: Palette, label: "Design", angle: 0 },
  { Icon: Code2, label: "Engineering", angle: 30 },
];

export default function Hero({ projects = [] }) {
  const clients = projects.filter((project) => project.slug && project.client).slice(0, 3);
  const [activeLayer, setActiveLayer] = useState(2);
  const [motionPaused, setMotionPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const sceneRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: .05 });
    if (sceneRef.current) observer.observe(sceneRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={styles.hero} aria-labelledby="hero-title" data-paused={motionPaused}>
      <div className={styles.layout}>
        <div className={styles.topline}>
          <p className={styles.kicker}><span aria-hidden="true" /> Your digital product partner</p>
          <span className={styles.origin}>Kathmandu, Nepal / Built for everywhere</span>
        </div>
        <div className={styles.mainGrid}>
          <div className={styles.intro}>
            <h1 id="hero-title" className={styles.title} aria-label="Built to evolve.">
              <span className={styles.titleLead} aria-hidden="true">Built to</span>
              <span className={styles.word} aria-hidden="true"><span>ev</span><span className={styles.wordSwitch}><i /></span><span>lve<span className={styles.wordPeriod}>.</span></span></span>
            </h1>
            <p className={styles.description}>We turn your next big idea into websites, apps, and software your business can build on.</p>
            <div className={styles.actions}>
              <Link href="/contact" className={styles.primary}>Start a project <ArrowUpRight size={18} aria-hidden="true" /></Link>
              <Link href="/portfolio" className={styles.secondary}>Explore our work <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <ul className={styles.capabilities} aria-label="Our approach">{capabilities.map(({ label }) => <li key={label}>{label}</li>)}</ul>
          </div>
          <div ref={sceneRef} className={styles.orbitScene} data-visible={inView} data-layer={activeLayer}>
            <div className={styles.orbitArtwork} aria-hidden="true">
              <div className={styles.orbitTrack} /><div className={styles.orbitFineLine} />
              {capabilities.map(({ label, angle }, index) => (
                <div key={label} className={styles.orbitItem} style={{ "--start-angle": `${angle}deg`, "--counter-angle": `${-angle}deg`, "--orbit-delay": `${index * -6}s` }}>
                  <span className={styles.orbitSignal} />
                </div>
              ))}
            </div>
            <svg className={styles.connections} viewBox="0 0 560 560" preserveAspectRatio="none" aria-hidden="true">
              <defs><linearGradient id="hero-wire-fade"><stop stopColor="currentColor" stopOpacity="0" /><stop offset=".3" stopColor="currentColor" /></linearGradient></defs>
              {[
                'M 0 110 H 150 Q 174 110 174 134 V 180 Q 174 196 198 196 H 330',
                'M 0 280 H 330',
                'M 0 450 H 140 Q 164 450 164 426 V 380 Q 164 364 188 364 H 330',
              ].map((path, index) => <g key={path} data-active={activeLayer === index}><path className={styles.wireBase} d={path} /><path className={styles.wirePulse} d={path} /><circle cx="330" cy={[196, 280, 364][index]} r="4" /></g>)}
            </svg>
            <div className={styles.layerStack} role="group" aria-label="Explore how we build">
              {capabilities.map(({ Icon, label }, index) => <button key={label} type="button" className={styles.layerCard} style={{ '--layer-index': index }} data-active={activeLayer === index} aria-pressed={activeLayer === index} aria-controls="hero-layer-detail" onPointerEnter={event => { if (event.pointerType === 'mouse') setActiveLayer(index); }} onFocus={() => setActiveLayer(index)} onClick={() => setActiveLayer(index)}>
                <span className={styles.layerNumber}>0{index + 1}</span>
                <Icon className={styles.layerIcon} strokeWidth={1.4} aria-hidden="true" />
                <span className={styles.layerLabel}>{label}</span>
                <span className={styles.layerPort} aria-hidden="true" />
              </button>)}
            </div>
            <div id="hero-layer-detail" className={styles.layerDetail} aria-live="polite"><span>0{activeLayer + 1} / {capabilities[activeLayer].label}</span><p>{['Your next big idea', 'Websites, apps, and software', 'From idea to launch'][activeLayer]}</p></div>
            <button type="button" className={styles.motionToggle} aria-label={motionPaused ? "Play hero animation" : "Pause hero animation"} aria-pressed={motionPaused} onClick={() => setMotionPaused((paused) => !paused)}>
              {motionPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
      <div className={styles.serviceRail} aria-label={clients.length ? "Recent project clients" : "Our expertise"}>
        <span>{clients.length ? "Built with CodeVerse" : "Strategy to launch"}</span>
        <ul>{clients.length ? clients.map((project) => <li key={project.slug}><Link href={`/portfolio/${project.slug}`}>{project.client}</Link></li>) : <><li>Websites</li><li>Web applications</li><li>Business systems</li></>}</ul>
        <Link href={clients.length ? "/portfolio" : "/services"}>{clients.length ? "View all work" : "Explore our expertise"}</Link>
      </div>
    </section>
  );
}
